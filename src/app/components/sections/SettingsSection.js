import React, { createRef } from "react"
import { createRoot } from "react-dom/client"
import styles from "../../page.module.css";
import { AboutSection } from "./AboutSection";
import { ChangeLogSection } from "./ChangeLogSection";

export class SettingsSection extends React.Component {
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
                    <p>settings (beta)</p>
                    <div style={{ position: "absolute", right: "10px", bottom: "10px" }} className={styles.selectQualityCloseButton}>
                        <svg onClick={() => this.destroy()} xmlns="http://www.w3.org/2000/svg" version="1.0" width="30px" height="30px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M1205 4023 c-107 -56 -153 -176 -110 -281 11 -25 193 -215 588 -609 l572 -573 -572 -572 c-395 -395 -577 -585 -588 -610 -72 -175 108 -355 283 -283 25 11 215 193 610 588 l572 572 573 -572 c394 -395 584 -577 609 -588 76 -31 184 -10 238 46 56 59 76 162 45 237 -11 25 -193 215 -588 610 l-572 572 572 573 c395 394 577 584 588 609 30 74 11 178 -44 235 -57 59 -161 80 -239 48 -25 -11 -215 -193 -609 -588 l-573 -572 -572 572 c-395 395 -585 577 -610 588 -48 19 -134 19 -173 -2z" />
                            </g>
                        </svg>
                    </div>
                </div>
                <div className={styles.aboutSectionContent}>
                    <div style={{ padding: "10px 20px", borderRadius: "8px", backdropFilter: "blur(20px)", border: "1px solid #1e1e1e", marginBottom: "10px" }}>
                        <p style={{ fontSize: "11px", color: "#ffffff80" }}>some of the settings can be buggy or not work well. we're trying to do our best to fix any issues, so if something doesn't work for you, report it on our twitter please!</p>
                    </div>
                    <div>
                        <h1 style={{ fontSize: "26px", margin: "auto 0" }}>youtube</h1>
                    </div>
                    <div style={{ paddingBottom: "5px" }}></div>
                    <p style={{ fontWeight: "bold", fontSize: "24px" }}>video</p>
                    <p>auto-download quality</p>
                    <div style={{ marginTop: "10px", background: "#0e0e0e", justifyContent: "space-around", border: "1px solid #1e1e1e", display: "flex", borderRadius: "16px", flexDirection: "row", width: "100%" }}>
                        <SettingQualitySelect label="select" />
                        <SettingQualitySelect label="4k" />
                        <SettingQualitySelect label="1440p" />
                        <SettingQualitySelect label="1080p" />
                        <SettingQualitySelect label="720p" />
                        <SettingQualitySelect label="480p" />
                        <SettingQualitySelect label="360p" />
                        <SettingQualitySelect label="240p" />
                        <SettingQualitySelect label="144p" />
                    </div>
                    <p style={{ fontSize: "11px", color: "#ffffff80", marginTop: "10px" }}>we'll try to download video in the set quality or lower. use <strong>select</strong> if you want to select quality and format yourself</p>
                    <br />
                    <p>extensions</p>
                    <SettingExtensionSelect label="just a pure audio :)" extension="mp3" />
                    <SettingExtensionSelect label="(max. 1920x1080, but better compatibility)" extension="mp4" />
                    <SettingExtensionSelect label="(allows 4k and higher, but worser compatibility + it may use a unsupported codec - vp9)" extension="webm" />
                    <div style={{ padding: "10px 20px", borderRadius: "8px", backdropFilter: "blur(20px)", border: "1px solid #1e1e1e", marginTop: "10px" }}>
                        <p style={{ fontSize: "11px", color: "#ffffff80" }}>if you won't choose any extension, you'll see all extensions in select quality menu or your format will be choosed depending on video quality</p>
                    </div>
                    <p style={{ fontSize: "11px", color: "#ffffff80", marginTop: "10px" }}>choose which extensions you want to use...</p>
                    <br />
                    <p style={{ fontWeight: "bold", fontSize: "24px" }}>audio</p>
                    <p>thumbnails</p>
                    <CropThumbnails label="crop thumbnails to be 1:1" />
                    <div style={{ padding: "10px 20px", borderRadius: "8px", backdropFilter: "blur(20px)", border: "1px solid #1e1e1e", marginBottom: "10px" }}>
                        <p style={{ fontSize: "11px", color: "#ffffff80" }}>this will make thumbnails squared (but only for .mp3)</p>
                    </div>
                    <br />
                    <p style={{ fontWeight: "bold", fontSize: "24px" }}>output</p>
                    <p style={{ paddingBottom: "10px" }}>file naming</p>
                    <div style={{ background: "#0e0e0e", borderRadius: "8px", border: "1px solid #1e1e1e", display: "flex", flexDirection: "column", gap: "10px", padding: "10px 15px" }}>
                        <div style={{ display: "flex", flexDirection: "row", gap: "10px", paddingBottom: "15px", borderBottom: "1px solid #1e1e1e" }}>
                            <p style={{ margin: "auto 0" }}>🎵</p>
                            <div style={{ display: "flex", flexDirection: "column" }}>
                                <p style={{ fontSize: "12px" }}>audio</p>
                                <p style={{ color: "#ffffff80", fontSize: "12px" }}>youtube-sticXkHxZC4.mp3</p>
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "row", gap: "10px" }}>
                            <p style={{ margin: "auto 0" }}>🎥</p>
                            <div style={{ display: "flex", flexDirection: "column" }}>
                                <p style={{ fontSize: "12px" }}>video</p>
                                <p style={{ color: "#ffffff80", fontSize: "12px" }}>youtube-sticXkHxZC4.mp4</p>
                            </div>
                        </div>
                    </div>
                    <div>
                        <h1 style={{ fontSize: "26px", margin: "auto 0" }}>spotify</h1>
                    </div>
                    <div style={{ paddingBottom: "5px" }}></div>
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
                        dom.render(<ChangeLogSection />)
                    }}>
                        <p><strong>📰</strong> changelog</p>
                    </div>
                </div>
            </div >
        )
    }
}

export class SettingQualitySelect extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            label: this.props.label
        }

        this.element = createRef()
    }

    componentDidMount() {
        if (localStorage.getItem("settings.preferQuality")) {
            if (localStorage.getItem("settings.preferQuality").replace("2160p", "4k") === this.state.label) {
                this.element.current.setAttribute("selected", "")
            }
        } else {
            if (this.props.label === "select") {
                this.element.current.setAttribute("selected", "")
            }
        }
    }

    onClick = (e) => {
        document.querySelectorAll("#settingsQualitySelector").forEach(selector => {
            if (selector.innerHTML !== this.props.label) {
                selector.removeAttribute("selected")
            }
        })

        e.target.setAttribute("selected", "")
        localStorage.setItem("settings.preferQuality", this.props.label.replace("4k", "2160p"))
    }

    render() {
        return (
            <div style={{ color: "#ffffff80", padding: "5px 0px", cursor: "pointer" }} ref={this.element} id="settingsQualitySelector" className={styles.settingsQualitySelector} onClick={this.onClick}><p style={{ pointerEvents: "none" }}>{this.props.label}</p></div>
        )
    }
}

export class SettingExtensionSelect extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            extension: this.props.extension
        }

        this.element = createRef()
    }

    componentDidMount = () => {
        if (JSON.parse(localStorage.getItem("settings.preferExtension")).includes(this.state.extension.replace(".", ""))) {
            this.element.current.checked = true
        }
    }

    onClick = (e) => {
        if (e.target.checked) {
            if (JSON.parse(localStorage.getItem("settings.preferExtension"))) {
                const preferExtension = JSON.parse(localStorage.getItem("settings.preferExtension"))
                preferExtension.push(this.state.extension)
                localStorage.setItem("settings.preferExtension", JSON.stringify(preferExtension))
            } else {
                const preferExtension = []
                preferExtension.push(this.state.extension)
                localStorage.setItem("settings.preferExtension", JSON.stringify(preferExtension))
            }
        } else {
            if (JSON.parse(localStorage.getItem("settings.preferExtension"))) {
                const preferExtension = JSON.parse(localStorage.getItem("settings.preferExtension"))
                let newExtension = []
                newExtension = preferExtension.filter(extension => extension !== this.state.extension)
                localStorage.setItem("settings.preferExtension", JSON.stringify(newExtension))
            } else {
                localStorage.setItem("settings.preferExtension", JSON.stringify(preferExtension))
            }
        }
    }

    render() {
        return (
            <div style={{ display: "flex", gap: "10px", padding: "5px 0" }}>
                <input ref={this.element} style={{ accentColor: "white", cursor: "pointer" }} type="checkbox" id={"extensionSelectionInput-" + this.state.extension} onClick={this.onClick}></input>
                <label htmlFor={"extensionSelectionInput-" + this.state.extension} className={styles.extensionSelectionLabel} style={{ fontSize: "14px", cursor: "pointer" }}>{"." + this.state.extension} <strong className={styles.extensionSelectionStrong} style={{ color: "#ffffff80", fontSize: "12px" }}>{this.props.label}</strong></label>
            </div>
        )
    }
}

export class CropThumbnails extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            label: this.props.label
        }

        this.element = createRef()
    }

    onClick = (e) => {
        localStorage.setItem("settings.audioCropThumbnails", e.target.checked)
    }

    componentDidMount() {
        if(localStorage.getItem("settings.audioCropThumbnails") === "true") {
            this.element.current.checked = true
        }
    }

    render() {
        return (
            <div style={{ display: "flex", gap: "10px", padding: "5px 0" }}>
                <input style={{ accentColor: "white", cursor: "pointer" }} ref={this.element} type="checkbox" onClick={this.onClick} id="cropThumb"></input>
                <label htmlFor="cropThumb" className={styles.extensionSelectionLabel} style={{ fontSize: "14px", cursor: "pointer" }}>{this.state.label}</label>
            </div>
        )
    }
}

export class DisableConversion extends React.Component {
    constructor(props) {
        super(props)

        this.state = {
            label: this.props.label
        }

        this.element = createRef()
    }

    onClick = (e) => {
        localStorage.setItem("settings.disableConversion", e.target.checked)
    }

    componentDidMount() {
        if(localStorage.getItem("settings.disableConversion") === "true") {
            this.element.current.checked = true
        }
    }

    render() {
        return (
            <div style={{ display: "flex", gap: "10px", padding: "5px 0" }}>
                <input style={{ accentColor: "white", cursor: "pointer" }} ref={this.element} type="checkbox" onClick={this.onClick} id="cropThumb"></input>
                <label htmlFor="cropThumb" className={styles.extensionSelectionLabel} style={{ fontSize: "14px", cursor: "pointer" }}>{this.state.label}</label>
            </div>
        )
    }
}