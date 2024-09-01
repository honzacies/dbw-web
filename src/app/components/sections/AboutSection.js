import React, { createRef } from "react"
import { createRoot } from "react-dom/client"
import styles from "../../page.module.css";
import { ChangeLogSection } from "./ChangeLogSection";
import { SettingsSection } from "./SettingsSection";

export class AboutSection extends React.Component {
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
          <p>about</p>
          <div style={{ position: "absolute", right: "10px", bottom: "10px" }} className={styles.selectQualityCloseButton}>
            <svg onClick={() => this.destroy()} xmlns="http://www.w3.org/2000/svg" version="1.0" width="30px" height="30px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">

              <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                <path d="M1205 4023 c-107 -56 -153 -176 -110 -281 11 -25 193 -215 588 -609 l572 -573 -572 -572 c-395 -395 -577 -585 -588 -610 -72 -175 108 -355 283 -283 25 11 215 193 610 588 l572 572 573 -572 c394 -395 584 -577 609 -588 76 -31 184 -10 238 46 56 59 76 162 45 237 -11 25 -193 215 -588 610 l-572 572 572 573 c395 394 577 584 588 609 30 74 11 178 -44 235 -57 59 -161 80 -239 48 -25 -11 -215 -193 -609 -588 l-573 -572 -572 572 c-395 395 -585 577 -610 588 -48 19 -134 19 -173 -2z" />
              </g>
            </svg>
          </div>
        </div>
        <div className={styles.aboutSectionContent}>
          <p style={{ fontWeight: "bold" }}>current build</p>
          <p style={{ color: "#ffffff" }}>version: 0.0.2</p>
          <p style={{ color: "#ffffff" }}>made with love by <strong className={styles.aboutSectionAuthorTag}><a target="_blank" href="https://bohnice.wtf" draggable={false}>honzawashere</a></strong></p>
          <br />
          <p style={{ fontWeight: "bold" }}>currently supported links</p>
          <div style={{ display: "flex", flexDirection: "row" }}>
            <AboutSectionSVG url="https://youtube.com" svg={<svg xmlns="http://www.w3.org/2000/svg" version="1.0" width="30px" height="30px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
              <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" stroke="none">
                <path d="M1005 4349 c-581 -46 -860 -221 -954 -601 -44 -177 -46 -231 -46 -1103 0 -893 3 -945 55 -1150 119 -463 420 -672 1045 -725 90 -8 573 -10 1565 -7 1524 4 1486 3 1705 51 381 83 597 295 685 670 50 216 53 266 57 1036 6 934 -7 1132 -88 1340 -108 281 -319 409 -784 477 -97 15 -288 17 -1620 19 -830 1 -1559 -2 -1620 -7z m1169 -1050 c46 -13 1085 -550 1134 -586 81 -61 86 -179 10 -250 -12 -12 -270 -151 -573 -309 -469 -245 -557 -288 -600 -291 -68 -5 -122 26 -152 87 l-23 44 0 579 c0 406 3 591 11 618 14 47 54 86 105 104 48 17 41 17 88 4z" />
              </g>
            </svg>} desc="youtube (songs, videos)">
            </AboutSectionSVG>
            <AboutSectionSVG url="https://music.youtube.com" svg={<svg xmlns="http://www.w3.org/2000/svg" version="1.0" width="30px" height="30px" viewBox="0 0 900.000000 900.000000" preserveAspectRatio="xMidYMid meet">
              <g transform="translate(0.000000,900.000000) scale(0.100000,-0.100000)" stroke="none">
                <path d="M4225 8989 c-1626 -104 -3056 -1062 -3769 -2524 -268 -548 -408 -1101 -447 -1753 -20 -328 12 -748 82 -1095 135 -672 410 -1282 827 -1834 237 -315 562 -639 881 -878 259 -194 576 -383 841 -500 58 -25 119 -52 135 -60 102 -47 388 -143 565 -190 437 -116 943 -170 1363 -146 454 26 842 98 1227 227 1636 551 2819 1993 3029 3694 36 285 46 536 32 782 -25 440 -95 821 -225 1212 -445 1337 -1510 2402 -2846 2843 -545 180 -1137 257 -1695 222z m639 -2163 c176 -29 363 -81 516 -143 632 -258 1122 -775 1346 -1418 36 -101 81 -287 101 -412 25 -151 25 -552 0 -707 -29 -182 -80 -369 -144 -526 -285 -698 -879 -1216 -1605 -1400 -212 -54 -309 -65 -578 -65 -269 1 -370 12 -578 65 -841 213 -1495 871 -1706 1716 -50 198 -61 300 -61 564 0 269 11 367 65 578 165 651 610 1212 1200 1511 286 146 530 218 860 254 89 10 490 -2 584 -17z" />
                <path d="M4335 6634 c-112 -10 -232 -29 -339 -55 -392 -96 -715 -279 -1006 -569 -328 -327 -527 -715 -605 -1180 -23 -136 -28 -446 -9 -590 61 -482 270 -907 614 -1250 328 -329 713 -526 1185 -606 128 -22 478 -25 615 -5 470 67 886 276 1220 610 345 347 553 769 614 1251 17 129 15 446 -4 565 -23 154 -86 380 -145 520 -171 408 -484 770 -873 1008 -318 196 -710 305 -1092 304 -74 0 -153 -1 -175 -3z m-529 -1025 c738 -416 913 -515 1159 -654 105 -59 208 -117 230 -129 361 -202 475 -269 475 -276 0 -3 -98 -66 -217 -139 -120 -73 -234 -144 -253 -156 -19 -12 -107 -67 -195 -120 -88 -54 -205 -126 -260 -160 -104 -65 -435 -268 -589 -362 -48 -30 -171 -106 -273 -169 -102 -63 -189 -114 -194 -114 -5 0 -9 476 -9 1170 0 664 4 1170 9 1170 5 0 57 -28 117 -61z" />
              </g>
            </svg>} desc="youtube music (songs)">
            </AboutSectionSVG>
            <AboutSectionSVG url="https://soundcloud.com" svg={
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" xmlSpace="preserve" width="30px" height="30px">
                <path style={{ fillRule: "evenodd", clipRule: "evenodd" }} fill="white" d="M10.069,16.995L9.931,14.43l0.138-6.345  c0-0.224,0.185-0.405,0.414-0.405c0.228,0,0.414,0.181,0.414,0.405l0.138,6.345l-0.138,2.565c0,0.224-0.185,0.405-0.414,0.405  C10.254,17.4,10.069,17.219,10.069,16.995z M8.414,16.995L8.276,14.43l0.138-4.725c0-0.224,0.185-0.405,0.414-0.405  c0.228,0,0.414,0.181,0.414,0.405l0.138,4.725l-0.138,2.565c0,0.224-0.185,0.405-0.414,0.405C8.599,17.4,8.414,17.219,8.414,16.995z   M6.759,16.995L6.621,14.43l0.138-5.265c0-0.224,0.185-0.405,0.414-0.405c0.228,0,0.414,0.181,0.414,0.405l0.138,5.265l-0.138,2.565  c0,0.224-0.185,0.405-0.414,0.405C6.944,17.4,6.759,17.219,6.759,16.995z M5.103,16.995L4.966,14.43l0.138-4.185  c0-0.224,0.185-0.405,0.414-0.405c0.228,0,0.414,0.181,0.414,0.405l0.138,4.185l-0.138,2.565c0,0.224-0.185,0.405-0.414,0.405  C5.289,17.4,5.103,17.219,5.103,16.995z M3.448,16.995L3.31,14.43l0.138-2.025C3.448,12.181,3.634,12,3.862,12  s0.414,0.181,0.414,0.405l0.138,2.025l-0.138,2.565c0,0.224-0.185,0.405-0.414,0.405S3.448,17.219,3.448,16.995z M1.793,16.995  L1.655,14.43l0.138-2.565c0-0.224,0.185-0.405,0.414-0.405c0.228,0,0.414,0.181,0.414,0.405l0.138,2.565l-0.138,2.565  c0,0.224-0.185,0.405-0.414,0.405C1.978,17.4,1.793,17.219,1.793,16.995z M0.138,15.915L0,14.43l0.138-1.485  c0-0.224,0.185-0.405,0.414-0.405s0.414,0.181,0.414,0.405l0.138,1.485l-0.138,1.485c0,0.224-0.185,0.405-0.414,0.405  S0.138,16.139,0.138,15.915z M19.515,11.131c0.365-0.136,0.761-0.211,1.175-0.211c1.828,0,3.31,1.451,3.31,3.24  s-1.482,3.24-3.31,3.24h-8.275c-0.457,0-0.828-0.364-0.828-0.811V7.95c0-1.35,2.483-1.35,2.483-1.35  C16.814,6.6,19.09,8.562,19.515,11.131z" />
              </svg>
            } desc="soundcloud (songs)">
            </AboutSectionSVG>
            <AboutSectionSVG url="https://open.spotify.com" svg={
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" xmlSpace="preserve" width="30px" height="30px">
                <g>
                  <g>
                    <g>
                      <path style={{ fillRule: "evenodd", clipRule: "evenodd" }} fill="white" d="M12,0C5.373,0,0,5.373,0,12c0,6.628,5.373,12,12,12c6.628,0,12-5.372,12-12C24,5.373,18.628,0,12,0z M17.503,17.308     c-0.216,0.354-0.676,0.464-1.028,0.249c-2.818-1.722-6.365-2.111-10.542-1.157c-0.403,0.092-0.804-0.16-0.896-0.562     c-0.092-0.402,0.159-0.804,0.563-0.895c4.571-1.045,8.492-0.595,11.655,1.338C17.608,16.495,17.719,16.956,17.503,17.308z      M18.972,14.041c-0.271,0.44-0.847,0.578-1.287,0.308c-3.225-1.982-8.142-2.557-11.958-1.398C5.233,13.1,4.71,12.821,4.56,12.327     c-0.149-0.495,0.13-1.016,0.624-1.167c4.358-1.323,9.776-0.682,13.48,1.594C19.104,13.025,19.242,13.601,18.972,14.041z      M19.098,10.638C15.23,8.341,8.85,8.13,5.157,9.251c-0.593,0.18-1.22-0.155-1.4-0.748c-0.18-0.593,0.155-1.22,0.748-1.4     c4.239-1.287,11.285-1.038,15.738,1.605c0.533,0.317,0.708,1.005,0.392,1.538C20.32,10.779,19.63,10.955,19.098,10.638z" />
                    </g>
                  </g>
                </g>
              </svg>
            } desc="spotify (songs)">
            </AboutSectionSVG>
          </div>
          <br />
          <p style={{ fontWeight: "bold" }}>important note</p>
          <p style={{ fontWeight: "bold" }}>if you're trying to download from a different link, the "Paste your link here..." input isn't going to do anything.</p>
          <br />
          <p style={{ fontWeight: "bold" }}>what is this?</p>
          <p>download.bohnice.wtf is a webpage created to help people download their favorite music and videos as simple as possible. with each version, this site is expanding and there are more and more supported platforms!</p>
          <br />
          <p>the idea is simple: open the page, paste a link, choose a quality + format and everything gets automatically downloaded for you</p>
          <br />
          <p>this page has no ads, trackers and other stuff</p>
          <br />
          <p style={{ fontWeight: "bold" }}>how it works?</p>
          <p style={{ fontWeight: "bold" }}>note: our servers work just like some sort of proxies, they do not save any content, they are just making connection between you and the site you're requesting content from</p>
          <br />
          <p>- when pasting url, this url is being sent to our API, where it tells the page more info about the current url (for example available qualities, thumbnail of the video and other stuff)</p>
          <br />
          <p>- after clicking on <strong>download</strong>, another request for the video and audio stream is being sent to the server (in case of youtube, audio and video is in most cases splitted into two streams).</p>
          <br />
          <p>- after downloading both of those streams, your device merges both streams together using <a target="_blank" href="https://github.com/ffmpegwasm/ffmpeg.wasm" className={styles.aboutSectionAuthorTag}>ffmpeg.wasm</a> and tries to convert them to most compatible codecs. this process depends on your hardware and also on the file's size</p>
          <br />
          <p>- then, if you're downloading a mp3, your mp3 gets written metadata using <a target="_blank" href="https://www.npmjs.com/package/browser-id3-writer" className={styles.aboutSectionAuthorTag}>browser-id3-writer</a>.</p>
          <br />
          <p>- this data is sent to your browser telling it it's a file and boom, your requested content is downloaded.</p>
          <br />
          <br />
          <p style={{ fontWeight: "bold" }}>plugins we use</p>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- axios</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- browser-id3-writer</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- fast-average-color</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- @ffmpeg/ffmpeg</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- @ffmpeg/util</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- next</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- react</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- react-dom</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- sharp</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- spotify-api.js</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- yt-search</a>
            <a style={{ color: "#ffffff" }} className={styles.aboutSectionLink} draggable={false}>- youtubei.js</a>
          </div>
          <br />
          <p style={{ fontWeight: "bold" }}>this project is completely free!</p>
        </div>
        <div className={styles.aboutSectionButtons}>
          <div className={styles.menuButton} onClick={() => {
            const dom = createRoot(document.querySelector("#notifSection") || document.body)
            dom.render(<ChangeLogSection />)
          }}>
            <p><strong>📰</strong> changelog</p>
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

export class AboutSectionSVG extends React.Component {
  constructor(props) {
    super(props)
    this.url = props.url
    this.svg = props.svg
    this.desc = props.desc

    this.dropDown = createRef()
  }

  render() {
    return (
      <a href={this.url} className={styles.aboutSectionSVG} style={{ padding: "10px" }}>
        <div className={styles.dropDown} ref={this.dropDown}>
          <p>{this.desc}</p>
        </div>
        {this.svg}
      </a>
    )
  }
}