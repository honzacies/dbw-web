import React, { createRef } from "react";
import { createRoot } from "react-dom/client"
import styles from "../page.module.css";
import { Input } from "./Input";
import { SettingsSection } from "./sections/SettingsSection";
import { AboutSection } from "./sections/AboutSection";
import axios from "axios"
import { Info, Settings } from "@mui/icons-material";

export class Main extends React.Component {
  constructor(props) {
    super(props)
    this.premium = createRef()
  }

  generateRandomString(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const charactersLength = characters.length;

    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }

    return result;
  }

  componentDidMount() {
    if (localStorage.getItem("settings.audioCropThumbnails") === null) {
      localStorage.setItem("settings.audioCropThumbnails", false)
    }

    if (localStorage.getItem("settings.preferExtension") === null) {
      localStorage.setItem("settings.preferExtension", "[\"mp4\", \"webm\", \"mp3\"]")
    }

    if (localStorage.getItem("settings.preferQuality") === null) {
      localStorage.setItem("settings.preferQuality", "select")
    }

    function getCookie(name) {
      if (document.cookie.includes(name)) {
        return document.cookie.split(";").filter(cookie => cookie.includes(name))[0].split("=")[1]
      } else {
        return undefined
      }
    }

    if (getCookie("key") === undefined) {
      axios.get("/api/getUser?key=" + getCookie("key")).then(response => {
        const json = response.data

        if (json.role !== "user") {
          const root = createRoot(document.querySelector(`#logged`))
          root.render(<LoggedUser json={json} />)
        } else {
          return
        }
      })
    }
  }

  render() {
    return (
      <div>
        <div className={styles.notifSectionBg + " " + styles.hidden} id="notifBg">
          <div className={styles.notifSection} id="notifSection">

          </div>
        </div>
        <div className={styles.main}>
          <div className={styles.mainTitle}>
            <h1>download.bohnice.wtf</h1>
            <h1 className={styles.mainTitleBlurred}>download.bohnice.wtf</h1>
          </div>
          <div className={styles.undertitle}>
            <h2>your favorite audio/video downloader.</h2>
            <p>made with love by <strong>honzawashere</strong></p>
          </div>
          <div id="logged"></div>
          <br />
          <Input />
          <p className={styles.noteText}>note: the input will accept your link only if it's from one of supported platforms. Check out <strong>about</strong> section.</p>
          <div className={styles.menuButtons}>
            <div className={styles.menuButton} style={{ display: "flex", gap: "5px" }} onClick={() => {
              const dom = createRoot(document.querySelector("#notifSection") || document.body)
              dom.render(<AboutSection />)
            }}>
              <Info fontSize="small"/>
              <p style={{ margin: "auto 0" }}>about</p>
            </div>
            <div className={styles.menuButton} style={{ display: "flex", gap: "5px" }} onClick={() => {
              const dom = createRoot(document.querySelector("#notifSection") || document.body)
              dom.render(<SettingsSection />)
            }}>
              <Settings fontSize="small"/>
              <p style={{ margin: "auto 0" }}>settings</p>
            </div>
          </div>
        </div>
      </div>
    )
  }
}

export class LoggedUser extends React.Component {
  constructor(props) {
    super(props)
    this.user = this.props.json

    const roles = {
      "premium": "Premium",
      "friend": "Friend",
      "owner": "Owner"
    }

    this.backgrounds = {
      "owner": "#9300FF80",
      "friend": "#F000F880",
      "premium": "#FF009E80",
    }

    console.log(this.user)
  }

  render() {
    return (
      <div>
        <p style={{ fontSize: "12px", fontWeight: "600", marginTop: "5px", width: "fit-content", color: this.user.role === "owner" ? this.backgrounds.owner : this.user.role === "friend" ? this.backgrounds.friend : this.backgrounds.premium, position: "relative", left: "50%", transform: "translate(-50%)" }}>welcome, <strong>{this.user.name}</strong></p>
      </div>
    )
  }
}