import React, { createRef } from "react"
import axios from "axios";
import styles from "../../page.module.css";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { Buffer } from "buffer"
import { Close, Download, Fullscreen, Pause, PlayArrow, PlayCircleFilledOutlined, VolumeOff, VolumeUp } from "@mui/icons-material";
import { FormControl, MenuItem, OutlinedInput, Select } from "@mui/material";
import VideocamIcon from '@mui/icons-material/Videocam';
import AudiotrackIcon from '@mui/icons-material/Audiotrack';
import { LoadingRing } from "../LoadingRing";
import { Play } from "next/font/google";

export class YouTubePremiumQualitySelector extends React.Component {
  constructor(props) {
    super(props)

    const json = props.response

    this.state = {
      autoDownload: false,
      currentMedia: json.response,
      downloadKey: json.key,
      downloadProps: {
        selectedQuality: json.response.qualities[0] || { label: "unknown" },
      },
      componentState: {
        isDownloading: false,
        currentStatusText: "",
      },
      downloadMuted: false,
      localStorage: {
        preferExtension: localStorage.getItem("settings.preferExtension") === null ? false : JSON.parse(localStorage.getItem("settings.preferExtension")),
        preferQuality: localStorage.getItem("settings.preferQuality") === null ? "select" : localStorage.getItem("settings.preferQuality")
      },
      player: {
        previewUrl: json.response.videoPreviews[0].url,
        state: {
          isPlaying: false,
          isPaused: false,
          isPreviewShown: true,
          isBuffering: false
        }
      }
    }

    this.downloadProgressRef = createRef()
    this.downloadBarRef = createRef()
    this.playerRef = createRef()
    this.playerControlsRef = createRef()

    this.qualityChange = this.qualityChange.bind(this)
    this.revealQualities = this.revealQualities.bind(this)
    this.closeWindow = this.closeWindow.bind(this)
    this.sendStreamDownloadRequest = this.sendStreamDownloadRequest.bind(this)
  }

  sendStreamDownloadRequest = async (quality) => {
    this.setState({ componentState: { isDownloading: true, currentStatusText: "Requesting stream urls..." } })

    if (this.state.downloadProps.selectedQuality.video) {
      if (this.state.downloadMuted) {
        // download ma byt mutlej
        axios.post(`/api/getStream`, {
          settings: {
            quality: this.state.downloadProps.selectedQuality.video ? this.state.downloadProps.selectedQuality.label : this.state.downloadProps.selectedQuality.audioBitrate,
            format: this.state.downloadProps.selectedQuality.video ? this.state.downloadProps.selectedQuality.container : "mp3"
          },
          key: this.state.downloadKey
        }, { headers: { 'Content-Type': 'application/json' } }).then((json) => {
          this.setState({ componentState: { isDownloading: true, currentStatusText: "Requesting video stream..." } })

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
          }).then(async (blob) => {
            if (blob.data.error) {
              // chyba
              return
            }

            progressBar.style.width = `0%`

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

            const video = URL.createObjectURL(blob.data)
            this.setState({ componentState: { isDownloading: true, currentStatusText: "Converting video..." } })
            const ffmpeg = new FFmpeg()
            const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd'

            ffmpeg.on("progress", ({ progress, time }) => {
              this.setState({ componentState: { isDownloading: true, currentStatusText: "Converting video: " + Math.floor(progress * 100) + "%" } })

              const progressBar = this.downloadProgressRef.current
              progressBar.style.width = `${Math.floor(progress * 100)}%`
            })

            await ffmpeg.load({
              coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
              wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm')
            })

            await ffmpeg.writeFile("videoBuffer." + this.state.downloadProps.selectedQuality.container, await fetchFile(video))
            await ffmpeg.exec(['-i', 'videoBuffer.' + this.state.downloadProps.selectedQuality.container, '-metadata', 'title=' + this.state.currentMedia.title, '-metadata', 'description=' + this.state.currentMedia.author.name, '-c:v', 'copy', 'output.' + this.state.downloadProps.selectedQuality.container])

            const data = (await ffmpeg.readFile("output" + '.' + this.state.downloadProps.selectedQuality.container))
            const videoBlob = window.URL.createObjectURL(new Blob([data.buffer], { type: "video/" + this.state.downloadProps.selectedQuality.container }))
            generateTempAttribute(videoBlob, this.state.downloadProps.selectedQuality.container)
          }).catch((e) => {
            if (e) {
              return e
            }
          })
        }).catch((e) => {
          if (e) {
            // chyba
          }
        })
        return
      }

      // download ma video a nema byt ani muted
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

          const progressBar = this.downloadProgressRef.current
          progressBar.style.width = `0%`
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
    } else {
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

          const audio = URL.createObjectURL(audioBlob.data)
          this.convertStream(audio)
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
      this.setState({ componentState: { isDownloading: true, currentStatusText: "Merging streams together: " + Math.floor(progress * 100) + "%" } })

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
      this.setState({ componentState: { isDownloading: true, currentStatusText: "Converting audio: " + Math.floor(progress * 100) + "%" } })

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
    this.setState({ componentState: { isDownloading: true, currentStatusText: "Writing track metadata..." } })
    const ID3Writer = require("browser-id3-writer")
    const writer = new ID3Writer(data.buffer)

    if (localStorage.getItem("settings.audioCropThumbnails") === "true") {
      const coverRequest = await axios.post("/api/croppedThumbnail", { url: this.state.currentMedia.imageUrl }, { responseType: "arraybuffer" })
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
    } else {
      const coverRequest = await axios.post("/api/thumbnail", { url: this.state.currentMedia.imageUrl }, { responseType: "arraybuffer" })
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
    if (this.state.localStorage.preferQuality !== "select") {
      // if the preferred extensions are only "mp3"
      if (this.state.localStorage.preferExtension.includes("mp3") && this.state.localStorage.preferExtension.length === 1) {
        // audio only
        this.setState({ downloadProps: { selectedQuality: this.state.currentMedia.qualities.sort((a, b) => a.audioBitrate + b.audioBitrate).filter(quality => quality.audio).reduce((a, b) => { return a.audioBitrate > b.audioBitrate ? a : b }) } })
      } else {
        // send automatically download request as the user has their preferred quality selected
        // this includes more extensions than audio, so let it pick from video rather than just audio :D
        // if there is no quality for the person (1080p on 480p wouldn't logically work), it'll pick the highest (first possible) :) 
        this.setState({ downloadProps: { selectedQuality: this.state.currentMedia.qualities.filter(quality => quality.label === this.state.localStorage.preferQuality).length === 0 ? this.state.currentMedia.qualities[0] : this.state.currentMedia.qualities.filter(quality => quality.label === this.state.localStorage.preferQuality)[0] } })
        this.setState({ autoDownload: true })
        this.sendStreamDownloadRequest()
      }
    }

    // here we wanna create a video with the stream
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

  startPlaying = () => {
    this.setState({ player: { previewUrl: this.state.player.previewUrl, state: { isPreviewShown: true, isPlaying: false, isPaused: false, isBuffering: true } } })
    this.playerRef.current.innerHTML = `<video id="previewVideo" controls style="position: relative;left:50%;transform:translate(-50%);max-width:100%" src="${this.state.player.previewUrl}"/>`
    const previewVideo = document.querySelector("#previewVideo")
    previewVideo.style.display = "none"

    previewVideo.addEventListener("canplay", () => {
      previewVideo.style.display = "block"
      this.setState({ player: { previewUrl: this.state.player.previewUrl, state: { isPreviewShown: false, isPlaying: false, isPaused: false, isBuffering: false } } })
      previewVideo.play()
    })

    previewVideo.onplay = () => {
      this.setState({ player: { state: { isPlaying: true, isPaused: false } } })
    }
    previewVideo.onpause = () => {
      this.setState({ player: { state: { isPlaying: false, isPaused: true } } })
    }
  }

  render() {
    return (
      <div style={{ display: "flex", flexDirection: "row" }}>
        <div className={styles.selectQuality} style={{ color: "white" }}>
          {this.state.isDownloading ? "" : <div className={styles.selectQualityCloseButton} style={{ left: "20px", right: "inherit !important" }} dark={!this.state.isLight}>
            <Close sx={{ fill: "white" }} onClick={() => this.closeWindow()} />
          </div>}
          <div className={styles.selectQualityContentDiv} style={{ width: "100%" }}>
            <div className={styles.selectQualityMetadata} style={{ flexDirection: "column", marginTop: "40px" }}>
              <div className={styles.selectQualityMetadataImage} style={{ width: "100%", display: "flex", justifyContent: "center", flexDirection: "row" }}>
                <div style={{ width: "100%", borderRadius: "12px", background: "black", position: "relative" }}>
                  {this.state.player.state.isPreviewShown ? <div style={{ width: "100%", position: "relative", height: "100%" }}>
                    <img src={this.state.currentMedia.imageUrl} alt={this.state.currentMedia.title} draggable={false} style={{ userSelect: "none", height: "100%", opacity: "0.5", width: "100%", objectFit: "cover", aspectRatio: "16 / 9" }}></img>
                    <div style={{ width: "100%", display: "flex", flexDirection: "row", justifyContent: "center", position: "absolute", top: "50%", transform: "translate(0,-50%)" }}>
                      {this.state.player.state.isBuffering ? <LoadingRing /> : <PlayCircleFilledOutlined onClick={this.startPlaying} sx={{ fontSize: "xxx-large", "&:hover": { cursor: "pointer", transform: "scale(1.1)" } }} />}
                    </div>
                  </div> : ""}
                  <div ref={this.playerRef}></div>
                </div>
              </div>
              <div className={styles.qualitySelectorMetadataContainer}>
                <h3 style={{ color: "white" }}>{this.state.currentMedia.title}</h3>
                <div style={{ display: "flex", flexDirection: "row", gap: "8px", paddingBottom: "10px", paddingTop: "10px" }}>
                  <img src={this.state.currentMedia.author.thumbnail} draggable={false} style={{ borderRadius: "50px", userSelect: "none" }} width="50" height="50" alt=""></img>
                  <div style={{ margin: "auto 0"}}>
                    <p style={{ color: "#ffffff", margin: "auto 0" }}>{this.state.currentMedia.author.name}</p>
                    <p style={{ color: "#ffffff80", margin: "auto 0" }}>{this.state.currentMedia.author.subscribers}</p>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "row", gap: "5px", paddingBottom: "10px" }}>
                  <p style={{ color: "#ffffff80", margin: "auto 0" }}>{this.state.currentMedia.viewCount.text}</p>
                  <p style={{ color: "#ffffff80", margin: "auto 0" }}>·</p>
                  <p style={{ color: "#ffffff80", margin: "auto 0" }}>{this.state.currentMedia.published.text}</p>
                </div>
                {this.state.componentState.autoDownload ? (
                  <p style={{ color: "white", marginBottom: "10px", fontSize: "14px" }}><strong>Quality:</strong> {!this.state.downloadProps.selectedQuality.video ? "🎵 " + this.state.downloadProps.selectedQuality.audioBitrate + "kbps" + ` (.mp3)` : this.state.downloadProps.selectedQuality.audio ? "🎥🚀 " + this.state.downloadProps.selectedQuality.label + ` (.${this.state.downloadProps.selectedQuality.container})` : "🎥 " + this.state.downloadProps.selectedQuality.label + ` (.${this.state.downloadProps.selectedQuality.container})`}</p>
                ) : ""}
              </div>
            </div>
            <div className={styles.selectQualityUnderContent}>
              {this.state.componentState.isDownloading ? "" : <FormControl>
                <Select value={`${this.state.downloadProps.selectedQuality.audio ? this.state.downloadProps.selectedQuality.audioBitrate : this.state.downloadProps.selectedQuality.label}-${this.state.downloadProps.selectedQuality.container}`} input={<OutlinedInput sx={{ height: "42px", background: "#6c48c63a", color: "white", border: "1px solid #6c48c677", outline: "none !important" }} />}>
                  {this.state.currentMedia.qualities.map((quality) => (
                    <MenuItem onClick={() => this.qualityChange(quality)} style={{ background: "#6c48c63a", color: "white" }} value={`${quality.audio ? quality.audioBitrate : quality.label}-${quality.audio ? "mp3" : quality.container}`}>
                      <div style={{ display: "flex", flexDirection: "row", gap: "10px" }}>
                        {quality.audio ? <AudiotrackIcon /> : <VideocamIcon />}
                        <p style={{ fontFamily: "'__Inter_36bd41', '__Inter_Fallback_36bd41'" }}>{quality.audio ? quality.audioBitrate + "kbps" : quality.label} (.{quality.container})</p>
                      </div>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>}
              {this.state.componentState.isDownloading ? <div style={{ width: "100%" }}>
                <div className={styles.downloadBar} ref={this.downloadBarRef} style={{ background: "#ffffff50" }}>
                  <div className={styles.downloadProgress} ref={this.downloadProgressRef} style={{ background: "#ffffff" }}></div>
                </div>
                <div className={styles.bottomText} style={{ color: "#ffffff", fontFamily: `"Noto Sans Mono", sans-serif`, paddingTop: "10px" }}>
                  <p>{this.state.componentState.currentStatusText}</p>
                </div>
              </div> :
                <div style={{ display: "flex", gap: "5px" }}>
                  {this.state.downloadProps.selectedQuality.audio ? "" : <button style={{ padding: "10px" }} onClick={() => { if (this.state.downloadMuted) { this.setState({ downloadMuted: false }) } else { this.setState({ downloadMuted: true }) } }}>
                    {this.state.downloadMuted ? <VolumeOff fontSize="small" /> : <VolumeUp fontSize="small" />}
                  </button>}
                  <button onClick={() => { this.sendStreamDownloadRequest() }}>
                    <Download fontSize="small" />
                    <p style={{ margin: "auto 0", fontSize: "16px" }}>download</p>
                  </button>
                </div>}
            </div>
            {this.state.downloadProps.selectedQuality.label.includes("1440p") || this.state.downloadProps.selectedQuality.label.includes("2160p") ? !this.state.componentState.isDownloading ? <div style={{ padding: "20px", background: "#6c48c63a", border: "1px solid #6c48c677", borderRadius: "12px" }}>
              <p style={{ color: "#ffffff80" }}>This quality is known to be less compatible. Your player may not be able to play the video, but only the audio.</p>
            </div> : "" : ""}
          </div>
        </div >
        <div style={{ width: "50%", fontFamily: "'__Inter_36bd41', '__Inter_Fallback_36bd41'", maxHeight: "800px" }}>
          <div style={{ width: "100%", marginLeft: "10px", height: "40%", marginRight: "10px", border: "1px solid #6c48c677", background: "#6c48c63a", maxHeight: "40%", overflowY: "auto", padding: "10px", borderRadius: "10px" }}>
            <strong style={{ paddingBottom: "5px" }}>Description</strong>
            <br />
            {this.state.currentMedia.description.map((line) => {
              const urlRegex = /(https?:\/\/[^\s]+)/g;
              const hasLink = urlRegex.test(line);

              if (hasLink) {
                const parts = line.split(urlRegex);

                return (
                  <p>
                    {parts.map((part, i) =>
                      urlRegex.test(part) ? (
                        <a style={{ color: "#6c48c6" }} href={part} target="_blank" rel="noopener noreferrer">
                          {part.length > 20 ? part.substring(0, 20) + "..." : part}
                        </a>
                      ) : (
                        part
                      )
                    )}
                  </p>
                );
              }

              return <p>{line === "" ? "\u200b" : line}</p>;
            })}
          </div>
          <div style={{ width: "100%", marginTop: "10px", overflowY: "auto", marginLeft: "10px", marginRight: "10px", border: "1px solid #6c48c677", background: "#6c48c63a", height: "calc(60% - 10px)", maxHeight: "calc(60% - 10px)", padding: "10px", borderRadius: "10px" }}>
            <strong style={{ paddingBottom: "5px" }}>Few comments</strong>
            <br />
            <div style={{ paddingTop: "20px" }}></div>
            {this.state.currentMedia.comments.length === 0 ? <p style={{ textAlign: "center" }}>This video has no comments/comments are disabled.</p> : this.state.currentMedia.comments.map((comment) => (
              <div style={{ display: "flex", flexDirection: "row", gap: "10px", paddingBottom: "20px" }}>
                <img src={comment.user.thumbnail} width="40px" height="40px" style={{ borderRadius: "40px" }} />
                <div>
                  <h1 style={{ fontSize: "16px" }}>{comment.user.name}</h1>
                  <p style={{ fontSize: "12px" }}>{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  qualityChange = (newQuality) => {
    this.setState({ downloadProps: { selectedQuality: newQuality } });
  };
}