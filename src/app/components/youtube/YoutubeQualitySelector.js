import React, { createRef } from "react"
import axios from "axios";
import styles from "../../page.module.css";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { Buffer } from "buffer"
import { Close, Download } from "@mui/icons-material";

export class YouTubeQualitySelector extends React.Component {
  constructor(props) {
    super(props)

    const json = props.response

    this.state = {
      currentMedia: json.response,
      downloadKey: json.key,
      downloadProps: {
        selectedQuality: json.response.qualities[0] || { label: "unknown" },
      },
      componentState: {
        autoDownload: this.props.autoDownload === true,
        isDownloading: false,
        currentStatusText: "",
      }
    }

    this.downloadProgressRef = createRef()
    this.downloadBarRef = createRef()

    this.qualityChange = this.qualityChange.bind(this)
    this.revealQualities = this.revealQualities.bind(this)
    this.closeWindow = this.closeWindow.bind(this)
    this.sendStreamDownloadRequest = this.sendStreamDownloadRequest.bind(this)
  }

  sendStreamDownloadRequest = async () => {
    this.setState({ componentState: { isDownloading: true, currentStatusText: "Requesting stream urls..." } })

    if (this.state.downloadProps.selectedQuality.video) {
      axios.post(`/api/getStream`, {
        settings: {
          quality: this.state.downloadProps.selectedQuality.video ? this.state.downloadProps.selectedQuality.label : this.state.downloadProps.selectedQuality.audioBitrate,
          format: this.state.downloadProps.selectedQuality.video ? this.state.downloadProps.selectedQuality.container : "mp3"
        },
        key: this.state.downloadKey
      }, { headers: { 'Content-Type': 'application/json' } }).then((json) => {
        this.setState({ componentState: { isDownloading: true, currentStatusText: "Requesting audio stream..." } })

        axios.get(`/api${json.data.url}`, {
          responseType: 'blob',
          onDownloadProgress: (progressEvent) => {
            const progressBar = this.downloadProgressRef.current
            const downloaded = progressEvent.loaded / 1024 / 1024
            const totalSize = progressEvent.total === 0 ? 0 : progressEvent.total / 1024 / 1024
            const percent = (downloaded / totalSize)
            progressBar.style.width = `${Math.min(percent * 100, 100).toFixed(2)}%`
            this.setState({ componentState: { isDownloading: true, currentStatusText: `Downloading audio stream: ${Number(progressEvent.loaded / 1024 / 1024).toString().substring(0, 5)} MB of ${Number(progressEvent.total / 1024 / 1024).toString().substring(0, 5)} MB` } })
          }
        }).then((audioBlob) => {
          if (audioBlob.data.error) {
            // chyba
            return
          }

          this.setState({ componentState: { isDownloading: true, currentStatusText: "Requesting video stream..." } })

          const audio = URL.createObjectURL(audioBlob.data)
          axios.get(`/api${json.data.videoUrl}`, {
            responseType: 'blob',
            onDownloadProgress: (progressEvent) => {
              const progressBar = this.downloadProgressRef.current
              const downloaded = progressEvent.loaded / 1024 / 1024
              const totalSize = progressEvent.total === 0 ? 0 : progressEvent.total / 1024 / 1024
              const percent = (downloaded / totalSize)
              progressBar.style.width = `${Math.min(percent * 100, 100).toFixed(2)}%`
              this.setState({ componentState: { isDownloading: true, currentStatusText: `Downloading video stream: ${Number(progressEvent.loaded / 1024 / 1024).toString().substring(0, 5)} MB of ${Number(progressEvent.total / 1024 / 1024).toString().substring(0, 5)} MB` } })
            }
          }).then((blob) => {
            if (blob.data.error) {
              // chyba
              return
            }

            const video = URL.createObjectURL(blob.data)
            this.mergeStreams(video, audio)
          }).catch((e) => {
            if (e) {
              return e
            }
          })
        }).catch((e) => {
          if (e) {
            console.log(e)
          }
        })
      }).catch((e) => {
        if (e) {
          // chyba
        }
      })
    }
  }

  mergeStreams = async (videoBlob, audioBlob) => {
    const generateTempAttribute = (url, format) => {
      const a = document.createElement("a")
      a.style.display = "none"
      a.href = url
      a.download = "youtube-" + this.state.currentMedia.videoId + "." + format
      document.body.appendChild(a)
      a.click()
      console.log("clicked on " + url)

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
      this.setState({ isDownloading: true, currentDownloadText: "Merging audio and video streams together: " + Math.floor(progress * 100) + "%" })

      const progressBar = this.downloadProgressRef.current
      progressBar.style.width = `${Math.floor(progress * 100)}%`
    })

    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm')
    })

    await ffmpeg.writeFile("videoBuffer." + this.state.downloadProps.selectedQuality.container, await fetchFile(videoBlob))
    await ffmpeg.writeFile("audioBuffer.mp4", await fetchFile(audioBlob))
    await ffmpeg.exec(['-i', 'videoBuffer.' + this.state.downloadProps.selectedQuality.container, '-i', 'audioBuffer.mp4', '-metadata', 'title=' + this.state.currentMedia.title, '-metadata', 'description=' + this.state.currentMedia.author.name, '-c:v', 'copy', '-c:a', this.state.downloadProps.selectedQuality.container !== "webm" ? 'aac' : 'copy', 'output.' + this.state.downloadProps.selectedQuality.container])

    const data = (await ffmpeg.readFile("output" + '.' + this.state.downloadProps.selectedQuality.container))
    const blob = window.URL.createObjectURL(new Blob([data.buffer], { type: "video/" + this.state.downloadProps.selectedQuality.container }))
    generateTempAttribute(blob, this.state.downloadProps.selectedQuality.container)
  }

  convertStream = async (audioBlob) => {
    const generateTempAttribute = (url, format) => {
      const a = document.createElement("a")
      a.style.display = "none"
      a.href = url
      a.download = "youtube-" + this.state.currentMedia.videoId + "." + format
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
      console.log(localStorage.getItem("settings.audioCropThumbnails"))
      const croppedCoverRequest = await axios.get("/api/croppedYoutubeThumbnail?imageUrl=" + this.state.currentMedia.imageUrl.split("/")[4] + "/" + this.state.currentMedia.imageUrl.split("/")[5], { responseType: "arraybuffer" })
      const coverBuffer = Buffer.from(croppedCoverRequest.data, 'binary')

      writer
        .setFrame("TIT2", this.state.currentMedia.title)
        .setFrame("TPE1", [this.state.currentMedia.name])
        .setFrame("APIC", {
          type: 3,
          data: coverBuffer,
          description: "Thumbnail"
        })

      writer.addTag()

      const blob = window.URL.createObjectURL(new Blob([Buffer.from(writer.arrayBuffer)], { type: "audio/" + "mp3" }))
      generateTempAttribute(blob, "mp3")
    } else {
      const coverRequest = await axios.get("/api/convertedYoutubeThumbnail?imageUrl=" + this.state.currentMedia.imageUrl.split("/")[4] + "/" + this.state.currentMedia.imageUrl.split("/")[5], { responseType: "arraybuffer" })
      const coverBuffer = Buffer.from(coverRequest.data, 'binary')

      writer
        .setFrame("TIT2", this.state.currentMedia.title)
        .setFrame("TPE1", [this.state.currentMedia.author.name])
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
    if (this.state.componentState.autoDownload === true) {
      this.sendStreamDownloadRequest()
    }

    document.querySelector("#notifBg")?.classList.remove(styles.hidden)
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
    document.querySelector("input").value = ""
    document.querySelector("input").innerHTML = ""
    document.querySelector("input").innerText = ""
  }

  render() {
    return (
      <div className={styles.selectQuality} style={{ color: "white" }}>
        <div className={styles.selectQualityContentDiv}>
          {this.state.isDownloading ? "" : <div className={styles.selectQualityCloseButton} dark={!this.state.isLight}>
            <Close sx={{ fill: "white" }} onClick={() => this.closeWindow()} />
          </div>}
          <div className={styles.selectQualityMetadata}>
            <div className={styles.selectQualityMetadataImage}>
              <img src={this.state.currentMedia.imageUrl} alt={this.state.currentMedia.title} draggable={false} style={{ userSelect: "none", objectFit: "cover", aspectRatio: "16 / 9" }} />
            </div>
            <div className={styles.qualitySelectorMetadataContainer}>
              <h3 style={{ color: "white" }}>{this.state.currentMedia.title}</h3>
              <div style={{ display: "flex", flexDirection: "row", gap: "8px", paddingBottom: "10px", paddingTop: "10px" }}>
                <img src={this.state.currentMedia.author.thumbnail} draggable={false} style={{ borderRadius: "30px", userSelect: "none" }} width="30" height="30" alt=""></img>
                <p style={{ color: "#ffffff80", margin: "auto 0" }}>{this.state.currentMedia.author.name}</p>
              </div>
              <div style={{ display: "flex", flexDirection: "row", gap: "5px", paddingBottom: "10px" }}>
                <p style={{ color: "#ffffff80", margin: "auto 0" }}>{this.state.currentMedia.viewCount.text}</p>
                <p style={{ color: "#ffffff80", margin: "auto 0" }}>·</p>
                <p style={{ color: "#ffffff80", margin: "auto 0" }}>{this.state.currentMedia.published.text}</p>
              </div>
              {this.props.skipToDownloadUI ? (
                <p style={{ color: "white", marginBottom: "10px", fontSize: "14px" }}><strong>Quality:</strong> {!this.state.downloadProps.selectedQuality.video ? "🎵 " + this.state.downloadProps.selectedQuality.audioBitrate + "kbps" + ` (.mp3)` : this.state.downloadProps.selectedQuality.audio ? "🎥🚀 " + this.state.downloadProps.selectedQuality.label + ` (.${this.state.downloadProps.selectedQuality.container})` : "🎥 " + this.state.downloadProps.selectedQuality.label + ` (.${this.state.downloadProps.selectedQuality.container})`}</p>
              ) : ""}
            </div>
          </div>
          <div className={styles.selectQualityUnderContent}>
            {this.state.componentState.isDownloading ? <div style={{ width: "100%" }}>
              <div className={styles.downloadBar} ref={this.downloadBarRef} style={{ background: "#ffffff50" }}>
                <div className={styles.downloadProgress} ref={this.downloadProgressRef} style={{ background: "#ffffff" }}></div>
              </div>
              <div className={styles.bottomText} style={{ color: "#ffffff", fontFamily: `"Noto Sans Mono", sans-serif`, paddingTop: "10px" }}>
                <p>{this.state.componentState.currentStatusText}</p>
              </div>
            </div> :
              this.state.currentMedia.qualities.error ? "" : <div style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", width: "100%" }}><div className={styles.qualitySelector} id="qualitySelector" onClick={() => this.revealQualities()}>
                <p>{!this.state.downloadProps.selectedQuality.video ? "🎵 " + this.state.downloadProps.selectedQuality.audioBitrate + "kbps" + ` (.mp3)` : this.state.downloadProps.selectedQuality.audio ? "🎥🚀 " + this.state.downloadProps.selectedQuality.label + ` (.${this.state.downloadProps.selectedQuality.container})` : "🎥 " + this.state.downloadProps.selectedQuality.label + ` (.${this.state.downloadProps.selectedQuality.container})`}</p>
                <svg xmlns="http://www.w3.org/2000/svg" version="1.0" width="20px" height="20px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">

                  <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                    <path d="M783 3543 c-29 -6 -63 -49 -63 -79 0 -15 20 -46 52 -81 29 -32 434 -451 901 -930 834 -858 849 -873 887 -873 38 0 53 15 887 873 467 479 872 898 901 930 59 65 64 91 28 134 l-24 28 -1774 1 c-975 1 -1783 -1 -1795 -3z" />
                  </g>
                </svg>
              </div>
                <button onClick={() => { this.sendStreamDownloadRequest() }}>
                  <Download fontSize="small" />
                  <p style={{ margin: "auto 0", fontSize: "16px" }}>download</p>
                </button>
              </div>}
          </div>
          {this.state.currentMedia.qualities.error ? this.state.downloadProps.selectedQuality.label.includes("1440p") || this.state.selectedQuality.label.includes("2160p") ? !this.state.componentState.isDownloading && !this.state.componentState.isConverting ? <p style={{ paddingTop: "10px", color: "#ffffff80" }}>This quality is known to be less compatible. Your player may not be able to play the video, but only the audio.</p> : "" : "" : ""}
          {this.state.componentState.isDownloading ? "" : this.state.currentMedia.qualities.error ? <p style={{ color: "white" }}>{this.state.currentMedia.qualities.error}</p> : <div className={styles.availableQualities} id="availableQualities">
            {this.state.currentMedia.qualities.sort((a, b) => parseInt(a.label.split("p")[0]) + parseInt(b.label.split("p")[0])).map((quality) => {
              return (
                <div className={styles.qualityOption} onClick={() => this.qualityChange(quality)}>
                  <p>{!quality.video ? "🎵 " + quality.audioBitrate + "kbps" + ` (.mp3)` : quality.audio ? "🎥🚀 " + quality.label + ` (.${quality.container})` : "🎥 " + quality.label + ` (.${quality.container})`}</p>
                </div>
              )
            })}
          </div>}
        </div>
      </div>
    )
  }

  qualityChange = (newQuality) => {
    this.setState({ downloadProps: { selectedQuality: newQuality } });
  };
}