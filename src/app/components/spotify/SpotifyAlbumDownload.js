import React, { act, createRef } from "react";
import styles from "../../page.module.css";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { FastAverageColor } from "fast-average-color";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import axios from "axios";
import { createRoot } from "react-dom/client";

let songsToDownload = []
let songList = []

function downloadTracks(list) {
    const map = songList.map(track => track.trackId)
    const toDownload = list.filter(track => map.includes(track.trackId))

    const current = toDownload.shift()

    const root = createRoot(document.querySelector("#notifSection"))
    root.render(<SpotifyAlbumDownloadTrackUI track={current} list={toDownload} />)
}

function formatDuration(ms) {
    let totalSeconds = Math.floor(ms / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    totalSeconds %= 3600;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    const parts = [];
    if (hours > 0) parts.push(hours);
    if (minutes > 0) parts.push(minutes);
    parts.push(String(seconds).padStart(2, '0'));

    return parts.join(':');
}

export class SpotifyAlbumDownload extends React.Component {
    constructor(props) {
        super(props)
        this.album = JSON.parse(props.props).album
        this.state = {
            color: "black",
            isLight: false,
            isDownloading: false,
            currentDownloadText: "",
            isConverting: false
        }

        this.downloadProgressRef = createRef()
        this.downloadBarRef = createRef()
        this.closeWindow = this.closeWindow.bind(this)
        this.imageRef = createRef()

        songsToDownload = this.album.trackList.map(track => (
            {
                name: track.name,
                artist: this.album.artist,
                album: this.album.name,
                cover: this.album.cover,
                link: "https://open.spotify.com/track/" + track.trackId,
                trackId: track.trackId
            }
        ))

        songList = this.album.trackList.map(track => (
            {
                name: track.name,
                artist: this.album.artist,
                album: this.album.name,
                cover: this.album.cover,
                link: "https://open.spotify.com/track/" + track.trackId,
                trackId: track.trackId
            }
        ))
    }

    sendStreamDownloadRequest = async () => {
        downloadTracks(songsToDownload)
    }

    componentDidMount() {
        document.querySelector("#notifBg")?.classList.remove(styles.hidden)

        const image = this.imageRef.current
        image.onload = () => {
            const fac = new FastAverageColor()
            this.setState({ color: fac.getColor(image).hex, isLight: fac.getColor(image).isLight })
        }
    }

    componentWillUnmount() {
        document.querySelector("#notifBg")?.classList.add(styles.hidden)
    }

    closeWindow() {
        document.querySelector("#notifBg")?.classList.add(styles.hidden)
        document.querySelector("input")?.removeAttribute("disabled")
    }

    render() {
        return (
            <div className={styles.selectQuality} style={{ height: "fit-content", opacity: this.state.color !== "black" ? "100%" : "0%", transition: "opacity 0.2s ease-in-out", background: this.state.color, transition: "background 0.2s ease-in-out" }}>
                <div className={styles.selectQualityContentDiv} style={{ position: "relative", width: "100%", top: "0px" }}>
                    {this.state.isDownloading ? "" : <div className={styles.selectQualityCloseButton}>
                        <svg onClick={() => this.closeWindow()} xmlns="http://www.w3.org/2000/svg" version="1.0" width="30px" height="30px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">

                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M1205 4023 c-107 -56 -153 -176 -110 -281 11 -25 193 -215 588 -609 l572 -573 -572 -572 c-395 -395 -577 -585 -588 -610 -72 -175 108 -355 283 -283 25 11 215 193 610 588 l572 572 573 -572 c394 -395 584 -577 609 -588 76 -31 184 -10 238 46 56 59 76 162 45 237 -11 25 -193 215 -588 610 l-572 572 572 573 c395 394 577 584 588 609 30 74 11 178 -44 235 -57 59 -161 80 -239 48 -25 -11 -215 -193 -609 -588 l-573 -572 -572 572 c-395 395 -585 577 -610 588 -48 19 -134 19 -173 -2z" />
                            </g>
                        </svg>
                    </div>}
                    <div className={styles.selectQualityMetadata}>
                        <div className={styles.selectQualityMetadataImage}>
                            <img ref={this.imageRef} src={"/api/spotifyThumbnail?imageUrl=" + this.album.cover.replace("https://i.scdn.co/image/", "")} alt={this.album.name} draggable={false} style={{ userSelect: "none" }} />
                        </div>
                        <div className={styles.selectQualityMetadataText} style={{ alignItems: "flex-end" }}>
                            <h3 style={{ color: this.state.isLight ? "black" : "white" }}>{this.album.name}</h3>
                            <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80", paddingBottom: "10px" }}>{this.album.artist}</p>
                        </div>
                    </div>
                    <div className={styles.selectQualityUnderContent}>
                        <div className={styles.selectQualityAlbumTracks} style={{ display: "flex", flexDirection: "column", gap: "10px", userSelect: "none" }}>
                            {this.album.trackList.map((track, index) => {
                                return (
                                    <SpotifyAlbumTrack key={index} trackId={track.trackId} isLight={this.state.isLight} fill={this.state.isLight ? "#000000" : "#ffffff"} thumbnail={"/api/spotifyThumbnail?imageUrl=" + this.album.cover.replace("https://i.scdn.co/image/", "")} name={track.name} length={track.length} artist={this.album.artist} album={this.album.name} />
                                )
                            })}
                        </div>
                    </div>
                    <div style={{ justifyContent: "space-between" }} className={styles.selectQualityUnderContent}>
                        <a className={styles.spotifyTosNote} style={{ margin: "auto 0", color: this.state.isLight ? "black" : "white", fontSize: "14px" }} href="https://developer.spotify.com/policy#ii-respect-content-and-creators">Covers, album names and song list comes from Spotify.</a>
                        <button style={{ position: "relative", right: "0" }} onClick={() => this.sendStreamDownloadRequest()}>download</button>
                    </div>

                    {this.state.isDownloading ? <div style={{ width: "100%" }}>
                        {this.state.isConverting ? <div className={styles.downloadBar} ref={this.downloadBarRef} style={{ background: this.state.isLight ? "#00000050" : "#ffffff50" }}>
                            <div className={styles.downloadProgress} ref={this.downloadProgressRef} style={{ background: this.state.isLight ? "#000000" : "#ffffff" }}></div>
                        </div> : ""}
                        <div className={styles.bottomText} style={{ color: this.state.isLight ? "#000000" : "#ffffff", fontFamily: `"Noto Sans Mono", sans-serif`, paddingTop: "10px" }}>
                            <p>{this.state.currentDownloadText}</p>
                        </div>
                    </div> :
                        ""}
                </div>
            </div>
        )
    }
}

export class SpotifyAlbumTrack extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            selected: true,
            trackId: this.props.trackId
        }
    }

    onClick = () => {
        if (!this.state.selected) {
            this.setState({ selected: true })
            songsToDownload.push({
                name: this.props.name,
                album: this.props.album,
                cover: this.props.thumbnail.replace("/api/spotifyThumbnail?imageUrl=", "https://i.scdn.co/image/"),
                link: "https://open.spotify.com/track/" + this.state.trackId,
                artist: this.props.artist,
                trackId: this.props.trackId
            })
        } else {
            this.setState({ selected: false })
            songsToDownload = songsToDownload.filter(track => track.trackId !== this.props.trackId)
        }
    }

    render() {
        return (
            <div className={styles.selectQualityAlbumTrack} onClick={this.onClick}>
                <div style={{ borderRadius: "8px", display: "flex", gap: "10px" }}>
                    {this.state.selected ? <div style={{ margin: "auto 0" }}>
                        <svg style={{ margin: "auto 0" }} xmlns="http://www.w3.org/2000/svg" version="1.0" width="20" height="20" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill={this.props.fill} stroke="none">
                                <path d="M910 4674 c-177 -47 -335 -175 -415 -339 -70 -141 -66 -20 -63 -1801 l3 -1609 26 -67 c74 -190 207 -323 397 -397 l67 -26 1625 0 1625 0 70 22 c195 62 356 223 418 418 l22 70 0 1625 0 1625 -26 67 c-74 191 -206 323 -397 397 l-67 26 -1615 2 c-1384 2 -1623 0 -1670 -13z m2809 -1084 c66 -33 111 -110 111 -190 0 -22 -11 -59 -27 -88 -41 -75 -1624 -1756 -1678 -1782 -57 -28 -140 -27 -193 3 -51 27 -603 610 -632 667 -45 88 -15 203 68 263 36 26 54 32 110 35 56 3 74 0 109 -20 25 -13 123 -109 239 -233 108 -115 201 -210 205 -210 4 0 310 322 679 715 768 819 792 843 846 858 51 14 114 7 163 -18z" />
                            </g>
                        </svg>
                    </div> : (
                        <div style={{ margin: "auto 0" }}>
                            <svg style={{ margin: "auto 0" }} xmlns="http://www.w3.org/2000/svg" version="1.0" width="20" height="20" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                                <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill={this.props.fill} stroke="none">
                                    <path d="M1140 4464 c-234 -50 -436 -254 -485 -489 -22 -105 -22 -2725 0 -2830 50 -237 252 -439 491 -490 103 -22 2724 -22 2829 0 181 38 349 168 433 335 75 151 72 67 72 1570 0 1503 3 1419 -72 1570 -84 167 -252 297 -433 335 -102 21 -2736 21 -2835 -1z m2830 -332 c72 -35 114 -75 151 -144 l34 -63 0 -1365 0 -1365 -27 -51 c-40 -76 -70 -107 -140 -145 l-63 -34 -1365 0 -1365 0 -63 34 c-69 37 -109 79 -144 151 l-23 45 0 1365 0 1365 25 50 c43 86 125 154 215 176 17 4 635 6 1375 6 l1345 -2 45 -23z" />
                                </g>
                            </svg>
                        </div>
                    )}
                    <img width="50" height="50" src={this.props.thumbnail} alt={this.props.name} draggable={false} style={{ userSelect: "none" }} />
                    <div style={{ margin: "auto 0" }}>
                        <h1 style={{ color: this.props.isLight ? "black" : "white" }}>{this.props.name}</h1>
                        <p style={{ color: this.props.isLight ? "#00000080" : "#ffffff80" }}>{this.props.artist}</p>
                    </div>
                </div>
                <div style={{ display: "column", gap: "5px" }}>
                    <p style={{ color: this.props.isLight ? "#00000080" : "#ffffff80" }}>{formatDuration(this.props.length)}</p>
                </div>
            </div>
        )
    }
}

export class SpotifyAlbumDownloadTrackUI extends React.Component {
    constructor(props) {
        super(props)
        this.track = props.track
        this.state = {
            color: "black",
            isLight: false,
            isDownloading: false,
            currentDownloadText: "Requesting audio stream...",
            isConverting: false
        }

        this.downloadProgressRef = createRef()
        this.downloadBarRef = createRef()
        this.closeWindow = this.closeWindow.bind(this)
        this.imageRef = createRef()
    }

    sendStreamDownloadRequest = async () => {
        this.setState({ isDownloading: true })

        const data = {
            platform: "spotify",
            audio: {
                chosenLink: this.track.link
            }
        }

        const audioRequest = await fetch("/api/requestAudioStream", {
            method: "POST",
            body: JSON.stringify(data),
            headers: {
                "Content-Type": "application/json"
            }
        })

        if (audioRequest.ok) {
            this.setState({ currentDownloadText: "Getting audio stream..." })
        } else {
            this.setState({ currentDownloadText: "Something went wrong..." })
        }

        const audioBlob = await audioRequest.blob()
        const audioUrl = URL.createObjectURL(audioBlob)

        this.convertStream(audioUrl)
        return
    }

    convertStream = async (audioBlob) => {
        const generateTempAttribute = (url, format) => {
            const a = document.createElement("a")
            a.style.display = "none"
            a.href = url
            a.download = "spotify-" + this.track.link.replace("https://open.spotify.com/track/", "") + "." + format
            document.body.appendChild(a)
            a.click()

            setTimeout(() => {
                document.querySelector("#notifSection").innerHTML = ""
                document.querySelector("#notifBg").classList.add(styles.hidden)
                document.querySelector("input").removeAttribute("disabled")
                a.remove()
                if (this.props.list.length > 0) {
                    downloadTracks(this.props.list)
                    console.log("end")
                } else {
                    console.log("end")
                }
            }, 1000)
        }

        this.setState({ isConverting: true })
        const ffmpeg = new FFmpeg()
        const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd'

        ffmpeg.on("progress", ({ progress, time }) => {
            this.setState({ currentDownloadText: "Converting audio: " + Math.floor(progress * 100) + "%" })

            const progressBar = this.downloadProgressRef.current
            progressBar.style.width = `${Math.floor(progress * 100)}%`
        })

        await ffmpeg.load({
            coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
            wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm')
        })

        await ffmpeg.writeFile("audioBuffer.mp3", await fetchFile(audioBlob))
        await ffmpeg.exec(['-i', 'audioBuffer.mp3', '-q:a', '0', '-map', 'a', 'audioOutput.mp3'])

        const data = (await ffmpeg.readFile("audioOutput" + '.' + "mp3"))

        this.setState({ isConverting: false })
        this.setState({ currentDownloadText: "Writing ID3 metadata..." })
        const ID3Writer = require("browser-id3-writer")
        const writer = new ID3Writer(data.buffer)

        const coverRequest = await axios.get("/api/spotifyThumbnail?imageUrl=" + this.track.cover.replace("https://i.scdn.co/image/", ""), { responseType: "arraybuffer" })
        const coverBuffer = Buffer.from(coverRequest.data, 'binary')

        writer
            .setFrame("TIT2", this.track.name)
            .setFrame("TPE1", [this.track.artist])
            .setFrame("TALB", this.track.album)
            .setFrame("APIC", {
                type: 3,
                data: coverBuffer,
                description: "Thumbnail"
            })

        writer.addTag()

        const blob = window.URL.createObjectURL(new Blob([Buffer.from(writer.arrayBuffer)], { type: "audio/" + "mp3" }))
        generateTempAttribute(blob, "mp3")
    }

    componentDidMount() {
        document.querySelector("#notifBg")?.classList.remove(styles.hidden)

        const image = this.imageRef.current
        image.onload = () => {
            const fac = new FastAverageColor()
            this.setState({ color: fac.getColor(image).hex, isLight: fac.getColor(image).isLight })
            this.sendStreamDownloadRequest()
        }

        console.log(this.props)
    }

    componentWillUnmount() {
        document.querySelector("#notifBg")?.classList.add(styles.hidden)
    }

    closeWindow() {
        document.querySelector("#notifBg")?.classList.add(styles.hidden)
        document.querySelector("input")?.removeAttribute("disabled")
    }

    render() {
        return (
            <div className={styles.selectQuality} style={{ opacity: this.state.color !== "black" ? "100%" : "0%", transition: "opacity 0.2s ease-in-out", background: this.state.color, transition: "background 0.2s ease-in-out" }}>
                <div className={styles.selectQualityContentDiv}>
                    {this.state.isDownloading ? "" : <div className={styles.selectQualityCloseButton}>
                        <svg onClick={() => this.closeWindow()} xmlns="http://www.w3.org/2000/svg" version="1.0" width="30px" height="30px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">

                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M1205 4023 c-107 -56 -153 -176 -110 -281 11 -25 193 -215 588 -609 l572 -573 -572 -572 c-395 -395 -577 -585 -588 -610 -72 -175 108 -355 283 -283 25 11 215 193 610 588 l572 572 573 -572 c394 -395 584 -577 609 -588 76 -31 184 -10 238 46 56 59 76 162 45 237 -11 25 -193 215 -588 610 l-572 572 572 573 c395 394 577 584 588 609 30 74 11 178 -44 235 -57 59 -161 80 -239 48 -25 -11 -215 -193 -609 -588 l-573 -572 -572 572 c-395 395 -585 577 -610 588 -48 19 -134 19 -173 -2z" />
                            </g>
                        </svg>
                    </div>}
                    <div className={styles.selectQualityMetadata}>
                        <div className={styles.selectQualityMetadataImage}>
                            <img ref={this.imageRef} src={"/api/spotifyThumbnail?imageUrl=" + this.track.cover.replace("https://i.scdn.co/image/", "")} alt={this.track.name} draggable={false} style={{ userSelect: "none" }} />
                        </div>
                        <div className={styles.selectQualityMetadataText} style={{ alignItems: "flex-end" }}>
                            <h3 style={{ color: this.state.isLight ? "black" : "white" }}>{this.track.name}</h3>
                            <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80" }}>{this.track.artist}</p>
                            <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80", fontSize: "12px", paddingBottom: "10px" }}>{this.track.album}</p>
                        </div>
                    </div>
                    <div className={styles.selectQualityUnderContent}>
                        {this.state.isDownloading ? <div style={{ width: "100%" }}>
                            {this.state.isConverting ? <div className={styles.downloadBar} ref={this.downloadBarRef} style={{ background: this.state.isLight ? "#00000050" : "#ffffff50" }}>
                                <div className={styles.downloadProgress} ref={this.downloadProgressRef} style={{ background: this.state.isLight ? "#000000" : "#ffffff" }}></div>
                            </div> : ""}
                            <div className={styles.bottomText} style={{ color: this.state.isLight ? "#000000" : "#ffffff", fontFamily: `"Noto Sans Mono", sans-serif`, paddingTop: "10px" }}>
                                <p>{this.state.currentDownloadText}</p>
                            </div>
                        </div> :
                            ""}
                    </div>
                </div>
            </div>
        )
    }
}