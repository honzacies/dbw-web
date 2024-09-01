import React, { createRef } from "react"
import axios from "axios";
import styles from "../../page.module.css";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { FastAverageColor } from "fast-average-color";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { Buffer } from "buffer"
import { createRoot } from "react-dom/client";
import { DownloadError } from "../DownloadError";

export class YouTubeMusicDownload extends React.Component {
  constructor(props) {
    super(props)
    this.video = JSON.parse(props.response).response
    this.key = JSON.parse(props.response).key
    this.state = {
      selectedQuality: this.video.qualities[0],
      color: "black",
      isLight: false,
      isDownloading: true,
      currentDownloadText: "",
      isConverting: false
    }

    this.downloadProgressRef = createRef()
    this.downloadBarRef = createRef()

    this.qualityChange = this.qualityChange.bind(this)
    this.revealQualities = this.revealQualities.bind(this)
    this.closeWindow = this.closeWindow.bind(this)
    this.sendStreamDownloadRequest = this.sendStreamDownloadRequest.bind(this)

    this.imageRef = createRef()
  }

  sendStreamDownloadRequest = async () => {
    this.setState({ isDownloading: true })

    fetch("http://localhost:3001/get-stream", {
      method: "POST",
      body: JSON.stringify({
        settings: {
          quality: this.state.selectedQuality.audioBitrate,
          format: "mp3",
        },
        key: this.key
      }),
      headers: {
        "Content-Type": "application/json"
      }
    }).then(async (fetch) => {
      if (fetch.ok) {
        const fetchResponse = await fetch.json()
        this.setState({ currentDownloadText: "Getting audio stream..." })
        axios.get("http://localhost:3001" + fetchResponse.url, {
          responseType: "blob"
        }).then(async (request) => {
          this.setState({ currentDownloadText: "Downloaded audio stream..." })
          this.convertStream(URL.createObjectURL(request.data))
          return
        }).catch(async (e) => {
          if (e) {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            console.log(e)
            document.querySelector("#notifBg")?.classList.remove(styles.hidden)
            return
          }
        })
      }
    })
  }

  convertStream = async (audioBlob) => {
    const generateTempAttribute = (url, format) => {
      const a = document.createElement("a")
      a.style.display = "none"
      a.href = url
      a.download = "ytm-" + this.video.videoId + "." + format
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

    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm')
    })

    await ffmpeg.writeFile("audioBuffer.mp4", await fetchFile(audioBlob))
    await ffmpeg.exec(['-i', 'audioBuffer.mp4', '-q:a', '0', '-map', 'a', 'audioOutput.mp3'])

    const data = (await ffmpeg.readFile("audioOutput" + '.' + "mp3"))

    this.setState({ isConverting: false })
    this.setState({ currentDownloadText: "Writing ID3 metadata..." })
    const ID3Writer = require("browser-id3-writer")
    const writer = new ID3Writer(data.buffer)

    if (localStorage.getItem("settings.audioCropThumbnails") === "true") {
      const croppedCoverRequest = await axios.get("/api/croppedYoutubeThumbnail?imageUrl=" + this.video.imageUrl, { responseType: "arraybuffer" })
      const coverBuffer = Buffer.from(croppedCoverRequest.data, 'binary')

      writer
        .setFrame("TIT2", this.video.title)
        .setFrame("TPE1", [this.video.author.name])
        .setFrame("APIC", {
          type: 3,
          data: coverBuffer,
          description: "Thumbnail"
        })

      writer.addTag()

      const blob = window.URL.createObjectURL(new Blob([Buffer.from(writer.arrayBuffer)], { type: "audio/" + "mp3" }))
      generateTempAttribute(blob, "mp3")
    } else {
      const coverRequest = await axios.get("/api/convertedYoutubeThumbnail?imageUrl=" + this.video.imageUrl, { responseType: "arraybuffer" })
      const coverBuffer = Buffer.from(coverRequest.data, 'binary')

      writer
        .setFrame("TIT2", this.video.title)
        .setFrame("TPE1", [this.video.author.name])
        .setFrame("APIC", {
          type: 3,
          data: coverBuffer,
          description: "Thumbnail"
        })

      writer.addTag()

      const blob = window.URL.createObjectURL(new Blob([Buffer.from(writer.arrayBuffer)], { type: "audio/" + "mp3" }))
      generateTempAttribute(blob, "mp3")
    }
  }

  componentDidMount() {
    if (this.props.skipToDownloadUI === true) {
      this.sendStreamDownloadRequest()
    }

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

  revealQualities() {
    const state = document.querySelector("#qualitySelector")?.getAttribute("opened")

    if (state === null) {
      document.querySelector("#qualitySelector")?.setAttribute("opened", "")
      if (document.querySelector("#availableQualities")) {
        document.querySelector("#availableQualities").style.display = "block"
        document.querySelector("#qualitySelector > svg").style.transform = "rotate(180deg)"
      } else {
        return
      }
    } else {
      document.querySelector("#qualitySelector")?.removeAttribute("opened")
      if (document.querySelector("#availableQualities")) {
        document.querySelector("#availableQualities").style.display = "none"
        document.querySelector("#qualitySelector > svg").style.transform = "rotate(0deg)"
      } else {
        return
      }
    }
  }

  closeWindow() {
    document.querySelector("#notifBg")?.classList.add(styles.hidden)
    document.querySelector("input")?.removeAttribute("disabled")
  }

  render() {
    return (
      <div className={styles.selectQuality} style={{ opacity: this.state.color !== "black" ? "100%" : "0%", transition: "opacity 0.2s ease-in-out", background: this.state.color, height: this.state.selectedQuality.label.includes("1440p") || this.state.selectedQuality.label.includes("2160p") ? !this.state.isDownloading && !this.state.isConverting ? "290px" : "" : "", transition: "background 0.2s ease-in-out" }}>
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
              <img ref={this.imageRef} src={"/api/croppedYoutubeThumbnail?imageUrl=" + this.video.imageUrl} alt={this.video.title} draggable={false} style={{ userSelect: "none" }} />
            </div>
            <div className={styles.qualitySelectorMetadataContainer}>
              <h3 style={{ color: this.state.isLight ? "black" : "white" }}>{this.video.title}</h3>
              <div style={{ paddingBottom: "10px", paddingTop: "10px" }}>
                <p style={{ color: this.state.isLight ? "#00000080" : "#ffffff80", margin: "auto 0" }}>{this.video.author.name}</p>
              </div>
              {this.props.skipToDownloadUI ? (
                <p style={{ color: this.state.isLight ? "black" : "white", marginBottom: "10px", fontSize: "14px" }}><strong>Quality:</strong> {!this.state.selectedQuality.video ? "🎵 " + this.state.selectedQuality.audioBitrate + "kbps" + ` (.mp3)` : this.state.selectedQuality.audio ? "🎥🚀 " + this.state.selectedQuality.label + ` (.${this.state.selectedQuality.container})` : "🎥 " + this.state.selectedQuality.label + ` (.${this.state.selectedQuality.container})`}</p>
              ) : ""}
            </div>
          </div>
          <div className={styles.selectQualityUnderContent}>
            <div style={{ width: "100%" }}>
              {this.state.isConverting ? <div className={styles.downloadBar} ref={this.downloadBarRef} style={{ background: this.state.isLight ? "#00000050" : "#ffffff50" }}>
                <div className={styles.downloadProgress} ref={this.downloadProgressRef} style={{ background: this.state.isLight ? "#000000" : "#ffffff" }}></div>
              </div> : ""}
              <div className={styles.bottomText} style={{ color: this.state.isLight ? "#000000" : "#ffffff", fontFamily: `"Noto Sans Mono", sans-serif`, paddingTop: "10px" }}>
                <p>{this.state.currentDownloadText}</p>
              </div>
            </div>
          </div>
          {this.video.lyrics === "N/A" ? "" : <div className={styles.selectQualityLyrics} style={{ paddingTop: "20px", paddingBottom: "20px" }}>
            <h1 style={{ color: this.state.isLight ? "#000000" : "#ffffff" }}>Lyrics</h1>
            {this.video.lyrics.map(lyric => {
              return (
                <div>
                  {lyric === "" ? <br /> : <p style={{ color: this.state.isLight ? "#000000" : "#ffffff", fontWeight: "400", fontFamily: `"Noto Sans Mono", sans-serif` }}>{lyric}</p>}
                </div>
              )
            })}
          </div>}
        </div>
      </div>
    )
  }

  qualityChange = (quality) => {
    this.setState({ selectedQuality: quality });
  };
}