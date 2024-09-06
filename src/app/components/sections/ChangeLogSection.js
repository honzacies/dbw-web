import React from "react"
import { createRoot } from "react-dom/client"
import styles from "../../page.module.css";
import { SettingsSection } from "./SettingsSection";
import { AboutSection } from "./AboutSection";
import { Close, Info, Settings } from "@mui/icons-material";

export class ChangeLogSection extends React.Component {
  constructor(props) {
    super(props)
  }

  destroy() {
    document.querySelector("#notifSection").innerHTML = ""
    document.querySelector("#notifBg").classList.add(styles.hidden)
    document.title = "download.bohnice.wtf"
  }

  componentDidMount() {
    document.querySelector("#notifBg")?.classList.remove(styles.hidden)
    document.title = "changelog · download.bohnice.wtf"
  }

  componentWillUnmount() {
    document.querySelector("#notifBg")?.classList.add(styles.hidden)
  }

  render() {
    return (
      <div className={styles.aboutSection}>
        <div className={styles.aboutSectionTop}>
          <p>changelogs</p>
          <div style={{ position: "absolute", right: "10px", bottom: "10px" }} className={styles.selectQualityCloseButton}>
            <Close onClick={() => this.destroy()} />
          </div>
        </div>
        <div className={styles.aboutSectionContent}>
          <p style={{ fontWeight: "bold" }}>12/07/2024: version 0.0.1</p>
          <p>- first version of this website. however, it only supports <a target="_blank" className={styles.aboutSectionAuthorTag} href="https://www.youtube.com/" draggable={false}>youtube.com</a> and <a target="_blank" className={styles.aboutSectionAuthorTag} href="https://music.youtube.com/" draggable={false}>music.youtube.com</a> now</p>
          <p>- age restricted videos are supported! 🥳</p>
        </div>
        <div className={styles.aboutSectionButtons}>
          <div className={styles.menuButton} style={{ display: "flex", gap: "5px" }} onClick={() => {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<AboutSection />)
          }}>
            <Info fontSize="small" />
            <p style={{ margin: "auto 0" }}>about</p>
          </div>
          <div className={styles.menuButton} style={{ display: "flex", gap: "5px" }} onClick={() => {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<SettingsSection />)
          }}>
            <Settings fontSize="small" />
            <p style={{ margin: "auto 0", fontFamily: "'__Inter_36bd41', '__Inter_Fallback_36bd41'" }}>settings</p>
          </div>
        </div>
      </div>
    )
  }
}