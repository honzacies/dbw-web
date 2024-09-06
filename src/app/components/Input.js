import React from "react"
import { createRoot } from "react-dom/client";
import styles from "../page.module.css";
import { LoadingRing } from "./LoadingRing";
import { YouTubeQualitySelector } from "./youtube/YoutubeQualitySelector";
import { DownloadError } from "./DownloadError";
import { SpotifyTrackDownload } from "./spotify/SpotifyTrackDownload";
import { SpotifyAlbumDownload } from "./spotify/SpotifyAlbumDownload";
import { SpotifyPlaylistDownload } from "./spotify/SpotifyPlaylistDownload";
import { YouTubePlaylistDownload } from "./youtube/YoutubePlaylistDownload";
import { YouTubeMusicDownload } from "./youtube/YoutubeMusicDownload";
import { PremiumError } from "./Premium";
import { SoundCloudMusicDownload } from "./soundcloud/SoundCloudTrackDownload";

import { Icon, InputBase, Paper } from "@mui/material";
import { Search } from "@mui/icons-material";
import axios from "axios";
import { YouTubePremiumQualitySelector } from "./youtube_premium/YouTubePremiumQualitySelector";

export class Input extends React.Component {
  constructor(props) {
    super(props)
  }

  async onValueChange(event) {
    const patterns = [
      "youtube.com/watch?v=",
      "www.youtube.com/watch?v=",
      "music.youtube.com/watch?v=",
      //"https://music.youtube.com/playlist?list=",
      "www.youtube.com/playlist?list=",
      "youtube.com/playlist?list=",
      "on.soundcloud.com",
      //"https://www.youtube.com/shorts/",
      //"https://youtube.com/shorts/",
      //"https://open.spotify.com/track/",
      "youtu.be/",
      //"https://open.spotify.com/album/",
      //"https://open.spotify.com/playlist/",
    ]

    const isLinkValid = patterns.some(pattern => event.target.value.includes(pattern))
    if (isLinkValid) {
      document.querySelector("#notifBg")?.classList.remove(styles.hidden)
      const dom = createRoot(document.querySelector("#notifSection") || document.body)
      dom.render(<LoadingRing />)

      event.target.setAttribute("disabled", "")

      function getCookie(name) {
        if (document.cookie.includes(name)) {
          return document.cookie.split(";").filter(cookie => cookie.includes(name))[0].split("=")[1]
        } else {
          return undefined
        }
      }

      let linkDetails = {
        url: event.target.value,
        userKey: getCookie("key")
      }

      axios.post("/api/streamData", linkDetails).then(req => {
        if (req.data.error) {
          if (req.data.error === "PremiumFeatureError") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<PremiumError props={req.data} />)
            document.querySelector("#notifBg")?.classList.remove(styles.hidden)
            return
          }
          const dom = createRoot(document.querySelector("#notifSection") || document.body)
          dom.render(<DownloadError props={req.data} />)
          document.querySelector("#notifBg")?.classList.remove(styles.hidden)
        } else {
          const platform = req.data.platform

          if (platform === "YouTubeVideo") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<YouTubeQualitySelector response={req.data} />)
          }
          if (platform === "YouTubePremiumVideo") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<YouTubePremiumQualitySelector response={req.data} />)
          }
          if (platform === "YouTubeMusicVideo") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<YouTubeMusicDownload response={req.data} skipToDownloadUI={true} />)
          }
          if (platform === "YouTubePlaylist") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<YouTubePlaylistDownload json={req.data} />)
          }
          if (platform === "SoundCloudTrack") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<SoundCloudMusicDownload response={req.data} />)
          }
          if (platform === "SpotifyTrack") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<SpotifyTrackDownload props={req.data} />)
          }
          if (platform === "SpotifyAlbum") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<SpotifyAlbumDownload props={req.data} />)
          }
          if (platform === "SpotifyPlaylist") {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<SpotifyPlaylistDownload props={req.data} />)
          }
        }
      })
    } else {
      if (event.target.getAttribute("disabled") === "") {
        event.target.removeAttribute("disabled")
      }
    }
  }

  render() {
    return (
      <Paper style={{ display: "flex", flexDirection: "row", background: "#6c48c63a", borderRadius: "16px", padding: "8px", boxShadow: "0 0 13px 7px #6c48c63a" }}>
        <Icon style={{ position: "relative", height: "100%", margin: "auto 0", marginLeft: "4px" }}>
          <Search sx={{ fill: "#ffffff80", margin: "auto 0" }} fontSize="small" />
        </Icon>
        <InputBase placeholder="Paste your link here..." onChange={this.onValueChange} sx={{ color: "white", fontFamily: '"Noto Sans Mono", sans-serif', borderRadius: "16px", marginLeft: "10px", width: "100%" }}></InputBase>
      </Paper>
    )
  }
}