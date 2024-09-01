import React from "react"
import { createRoot } from "react-dom/client"
import styles from "../../page.module.css";
import { SettingsSection } from "./SettingsSection";
import { AboutSection } from "./AboutSection";

export class ChangeLogSection extends React.Component {
    constructor(props) {
      super(props)
    }
  
    destroy() {
      document.querySelector("#notifSection").innerHTML = ""
      document.querySelector("#notifBg").classList.add(styles.hidden)
    }
  
    componentDidMount() {
      document.querySelector("#notifBg")?.classList.remove(styles.hidden)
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
              <svg onClick={() => this.destroy()} xmlns="http://www.w3.org/2000/svg" version="1.0" width="30px" height="30px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
  
                <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                  <path d="M1205 4023 c-107 -56 -153 -176 -110 -281 11 -25 193 -215 588 -609 l572 -573 -572 -572 c-395 -395 -577 -585 -588 -610 -72 -175 108 -355 283 -283 25 11 215 193 610 588 l572 572 573 -572 c394 -395 584 -577 609 -588 76 -31 184 -10 238 46 56 59 76 162 45 237 -11 25 -193 215 -588 610 l-572 572 572 573 c395 394 577 584 588 609 30 74 11 178 -44 235 -57 59 -161 80 -239 48 -25 -11 -215 -193 -609 -588 l-573 -572 -572 572 c-395 395 -585 577 -610 588 -48 19 -134 19 -173 -2z" />
                </g>
              </svg>
            </div>
          </div>
          <div className={styles.aboutSectionContent}>
            <p style={{ fontWeight: "bold" }}>12/07/2024: version 0.0.1</p>
            <p>- first version of this website. however, it only supports <a target="_blank" className={styles.aboutSectionAuthorTag} href="https://www.youtube.com/" draggable={false}>youtube.com</a> and <a target="_blank" className={styles.aboutSectionAuthorTag} href="https://music.youtube.com/" draggable={false}>music.youtube.com</a> now</p>
            <p>- age restricted videos are supported! 🥳</p>
          </div>
          <div className={styles.aboutSectionButtons}>
            <div className={styles.menuButton} onClick={() => {
              const dom = createRoot(document.querySelector("#notifSection") || document.body)
              dom.render(<AboutSection />)
            }}>
              <p><strong>🔍</strong> about</p>
            </div>
            <div className={styles.menuButton} onClick={() => {
              const dom = createRoot(document.querySelector("#notifSection") || document.body)
              dom.render(<SettingsSection />)
            }}>
              <p><strong>⚙️</strong> settings</p>
            </div>
          </div>
        </div>
      )
    }
  }