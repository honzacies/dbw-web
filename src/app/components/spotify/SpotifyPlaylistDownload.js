import React, { createRef } from "react";
import styles from "../../page.module.css";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { FastAverageColor } from "fast-average-color";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import axios from "axios";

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

export class SpotifyPlaylistDownload extends React.Component {
    constructor(props) {
        super(props)
        this.playlist = JSON.parse(props.props).playlist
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

        songsToDownload = this.playlist.trackList.map(track => (
            {
                name: track.name,
                artist: this.album.artist,
                album: this.album.name,
                cover: this.album.cover,
                link: "https://open.spotify.com/track/" + track.trackId,
                trackId: track.trackId
            }
        ))

        songList = this.playlist.trackList.map(track => (
            {
                name: track.name,
                artist: track.artist,
                album: track.album,
                cover: track.cover,
                link: "https://open.spotify.com/track/" + track.trackId,
                trackId: track.trackId
            }
        ))
    }

    sendStreamDownloadRequest = async () => {
        this.setState({ isDownloading: true })

        const data = {
            platform: "spotify",
            audio: {
                chosenLink: this.album.link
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

        //this.convertStream(audioUrl)
        return
    }

    componentDidMount() {
        document.querySelector("#notifBg")?.classList.remove(styles.hidden)

        const image = this.imageRef.current
        image.onload = () => {
            const fac = new FastAverageColor()
            this.setState({ color: fac.getColor(image).hex, isLight: fac.getColor(image).isLight })
            //this.sendStreamDownloadRequest()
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
                    <div className={styles.selectQualityCloseButton}>
                        <svg onClick={() => this.closeWindow()} xmlns="http://www.w3.org/2000/svg" version="1.0" width="30px" height="30px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">

                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M1205 4023 c-107 -56 -153 -176 -110 -281 11 -25 193 -215 588 -609 l572 -573 -572 -572 c-395 -395 -577 -585 -588 -610 -72 -175 108 -355 283 -283 25 11 215 193 610 588 l572 572 573 -572 c394 -395 584 -577 609 -588 76 -31 184 -10 238 46 56 59 76 162 45 237 -11 25 -193 215 -588 610 l-572 572 572 573 c395 394 577 584 588 609 30 74 11 178 -44 235 -57 59 -161 80 -239 48 -25 -11 -215 -193 -609 -588 l-573 -572 -572 572 c-395 395 -585 577 -610 588 -48 19 -134 19 -173 -2z" />
                            </g>
                        </svg>
                    </div>
                    <div className={styles.selectQualityMetadata}>
                        <div className={styles.selectQualityMetadataImage}>
                            <img ref={this.imageRef} src={"/api/spotifyThumbnail?imageUrl=" + this.playlist.cover.replace("https://i.scdn.co/image/", "")} alt={this.playlist.name} draggable={false} style={{ userSelect: "none" }} />
                        </div>
                        <div className={styles.selectQualityMetadataText}>
                            <h3 style={{ color: this.state.isLight ? "black" : "white" }}>{this.playlist.name}</h3>
                            {this.playlist.description === "" ? "" : (
                                <div>
                                    <p style={{ fontStyle: "italic", color: this.state.isLight ? "#00000080" : "#ffffff80" }}>{this.playlist.description}</p>
                                    <br/>
                                </div>
                            )}
                            <div style={{ display: "flex", flexDirection: "row", gap: "10px", paddingBottom: "10px", paddingTop: "10px" }}>
                                <img src={this.playlist.owner.thumbnail} draggable={false} style={{ borderRadius: "30px"}} width="30" height="30"></img>
                                <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80", margin: "auto 0" }}>{this.playlist.owner.name}</p>
                            </div>
                        </div>
                    </div>
                    <div className={styles.selectQualityUnderContent}>
                        <div className={styles.selectQualityAlbumTracks} style={{ display: "flex", flexDirection: "column", gap: "10px", userSelect: "none" }}>
                            {this.playlist.trackList.map((track) => {
                                return (
                                    <div className={styles.selectQualityAlbumTrack}>
                                        <div style={{ borderRadius: "8px", display: "flex", gap: "10px" }}>
                                            <img width="50" height="50" src={track.cover === "/images/empty.png" ? "/images/empty.png" : "/api/spotifyThumbnail?imageUrl=" + track.cover.replace("https://i.scdn.co/image/", "")} alt={track.name} draggable={false} style={{ userSelect: "none" }} />
                                            <div style={{ margin: "auto 0" }}>
                                                <h1 style={{ color: this.state.isLight ? "black" : "white" }}>{track.name} {track.local ? "(Local File)" : ""}</h1>
                                                <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80" }}>{track.artist}</p>
                                            </div>
                                        </div>
                                        <div style={{ display: "column", gap: "5px" }}>
                                            <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80" }}>{formatDuration(track.length)}</p>
                                        </div>
                                    </div>
                                )
                            })}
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
            </div>
        )
    }
}