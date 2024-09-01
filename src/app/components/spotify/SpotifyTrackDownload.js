import React, { createRef } from "react";
import styles from "../../page.module.css";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { FastAverageColor } from "fast-average-color";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import axios from "axios";

export class SpotifyTrackDownload extends React.Component {
    constructor(props) {
        super(props)
        this.track = JSON.parse(props.props)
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
            }, 1000)
        }

        this.setState({ isConverting: true })
        const ffmpeg = new FFmpeg()
        const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd'

        ffmpeg.on("progress", ({ progress, time }) => {
            console.log(progress, time)
            this.setState({ currentDownloadText: "Converting audio: " + Math.floor(progress * 100) + "%" })

            const progressBar = this.downloadProgressRef.current
            progressBar.style.width = `${Math.floor(progress * 100)}%`
        })

        ffmpeg.on("log", ({ message }) => {
            console.log(`[ffmpeg] ${message}`)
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

        const coverRequest = await axios.get("/api/spotifyThumbnail?imageUrl=" + this.track.imageUrl.replace("https://i.scdn.co/image/", ""), { responseType: "arraybuffer" })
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
                            <img ref={this.imageRef} src={"/api/spotifyThumbnail?imageUrl=" + this.track.imageUrl.replace("https://i.scdn.co/image/", "")} alt={this.track.name} draggable={false} style={{ userSelect: "none" }} />
                        </div>
                        <div className={styles.selectQualityMetadataText}>
                            <h3 style={{ color: this.state.isLight ? "black" : "white" }}>{this.track.title}</h3>
                            <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80" }}>{this.track.artists.map(artist => artist.name).join(", ")}</p>
                            <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80", fontSize: "12px", paddingBottom: "10px" }}>{this.track.status}</p>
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