import React from "react"
import styles from "../page.module.css";

export class PremiumError extends React.Component {
    constructor(props) {
        super(props)

        this.error = JSON.parse(props.props)
    }

    destroy() {
        document.querySelector("#notifSection").innerHTML = ""
        document.querySelector("#notifBg").classList.add(styles.hidden)
        document.querySelector("input").removeAttribute("disabled")
        document.querySelector("input").value = ""
    }

    render() {
        return (
            <div className={styles.downloadError}>
                <div style={{ width: "100px", height: "100px", WebkitUserSelect: "none", WebkitUserModify: "none", userSelect: "none" }}>
                    <img src="https://download.bohnice.wtf/img/premium.png" draggable={false} style={{ width: "100px", height: "100px" }}></img>
                </div>
                <div className={styles.downloadErrorTitle}>
                    <h1 style={{ fontSize: "26px", paddingBottom: "5px", userSelect: "none" }}>Premium feature</h1>
                    <p style={{ paddingBottom: "5px" }}>There are some features that require premium, for example this one. Take a look at benefits of having premium and maybe you'll be interested!</p>
                    <PremiumFeature color="#00ff4c" name="Playlist Downloads" description="Download all playlists you want!" icon={
                        <svg style={{ position: "relative", top: "50%", left: "50%", marginLeft: "1px", marginBottom: "1px", transform: "translate(-50%,-50%)" }} xmlns="http://www.w3.org/2000/svg" version="1.0" width="15px" height="15px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M0 4610 l0 -340 2050 0 2050 0 0 340 0 340 -2050 0 -2050 0 0 -340z" />
                                <path d="M0 3240 l0 -340 2050 0 2050 0 0 340 0 340 -2050 0 -2050 0 0 -340z" />
                                <path d="M0 1880 l0 -340 1365 0 1365 0 0 340 0 340 -1365 0 -1365 0 0 -340z" />
                                <path d="M3410 1194 c0 -854 2 -1015 14 -1012 14 3 1696 1011 1693 1014 -12 11 -1691 1014 -1698 1014 -5 0 -9 -403 -9 -1016z" />
                            </g>
                        </svg>} />
                    <PremiumFeature color="#00e68e" name="Album Downloads" description="Download any albums you want!" icon={
                        <svg style={{ position: "relative", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} xmlns="http://www.w3.org/2000/svg" version="1.0" width="20px" height="20px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                            <g xmlns="http://www.w3.org/2000/svg" transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M2370 5114 c-19 -2 -78 -9 -130 -15 -791 -90 -1522 -586 -1924 -1305 -146 -262 -252 -587 -297 -914 -20 -143 -18 -527 4 -670 90 -586 331 -1065 738 -1467 63 -62 155 -145 204 -185 641 -512 1494 -684 2290 -461 929 260 1646 1043 1819 1987 156 845 -103 1682 -705 2285 -399 398 -879 639 -1449 726 -100 15 -472 28 -550 19z m-573 -864 c58 -53 37 -105 -61 -158 -329 -178 -582 -443 -745 -782 -102 -212 -155 -426 -168 -670 -6 -111 -9 -127 -29 -147 -31 -31 -78 -30 -109 2 -22 21 -25 33 -25 95 0 236 72 545 180 778 140 299 383 582 660 769 93 63 225 133 250 133 15 0 36 -9 47 -20z m-218 -686 c33 -42 27 -73 -30 -139 -137 -162 -232 -351 -284 -568 -29 -119 -44 -139 -98 -135 -30 2 -45 10 -61 31 -20 27 -20 28 -3 115 49 236 187 513 334 670 42 44 55 52 85 52 28 0 42 -7 57 -26z m1144 -59 c372 -65 666 -337 769 -714 31 -110 31 -352 0 -462 -98 -357 -362 -617 -718 -706 -105 -26 -334 -24 -441 4 -241 64 -448 211 -577 410 -201 311 -206 711 -14 1023 206 335 597 512 981 445z m1712 -880 c22 -21 25 -33 25 -95 0 -171 -43 -409 -107 -594 -150 -434 -453 -796 -865 -1034 -78 -45 -99 -52 -128 -48 -37 6 -57 25 -67 64 -10 39 13 70 75 101 93 47 259 162 352 244 264 232 461 569 539 922 23 106 41 258 41 350 0 57 3 69 25 90 15 16 36 25 55 25 19 0 40 -9 55 -25z m-411 -258 c20 -27 20 -28 3 -115 -49 -236 -187 -513 -334 -670 -42 -44 -55 -52 -85 -52 -28 0 -42 7 -57 26 -32 41 -27 73 25 134 145 174 237 356 289 573 29 119 44 139 98 135 30 -2 45 -10 61 -31z" />
                                <path d="M2466 2824 c-70 -22 -149 -103 -170 -174 -33 -112 -11 -206 67 -284 169 -168 450 -68 474 169 17 161 -119 307 -281 304 -23 0 -63 -7 -90 -15z m178 -183 c26 -27 31 -39 31 -81 0 -43 -5 -54 -33 -82 -28 -28 -39 -33 -82 -33 -43 0 -54 5 -82 33 -28 28 -33 39 -33 81 0 52 25 92 70 112 37 16 96 3 129 -30z" />
                            </g>
                        </svg>
                    } />
                    <PremiumFeature color="#00cfd3" name="Beta Features" description="Test new features sooner than free users!" icon={
                        <svg style={{ position: "relative", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} xmlns="http://www.w3.org/2000/svg" version="1.0" width="20px" height="20px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M2375 4899 c-782 -64 -1478 -510 -1864 -1196 -324 -576 -385 -1281 -167 -1912 116 -334 288 -611 540 -869 705 -723 1792 -913 2701 -472 491 239 898 659 1115 1150 358 809 242 1724 -306 2422 -129 164 -385 396 -564 510 -199 127 -446 236 -665 293 -166 44 -277 62 -445 75 -150 11 -199 11 -345 -1z m299 -879 c20 -14 49 -43 64 -64 l27 -39 3 -631 2 -630 309 -311 c337 -338 337 -339 329 -445 -5 -68 -33 -116 -92 -158 -35 -24 -49 -27 -116 -27 -67 0 -82 3 -116 27 -22 15 -191 180 -376 365 -278 279 -338 345 -347 378 -9 29 -11 231 -9 737 l3 696 30 43 c45 64 104 91 186 87 50 -3 75 -10 103 -28z" />
                            </g>
                        </svg>
                    } />
                    <PremiumFeature color="#00b7f1" name="Premium-Only Content" description="Download Premium-Only content from YouTube!" icon={
                        <svg style={{ position: "relative", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} xmlns="http://www.w3.org/2000/svg" version="1.0" width="25px" height="25px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M1025 3659 c-242 -214 -449 -399 -460 -409 -19 -20 -17 -20 417 -20 l436 0 218 402 c121 221 221 405 222 410 2 4 -86 8 -195 8 l-198 -1 -440 -390z" />
                                <path d="M1840 3654 c-118 -218 -216 -402 -218 -410 -3 -12 135 -14 917 -14 507 0 921 2 921 5 0 3 -99 187 -221 410 l-221 405 -481 0 -482 -1 -215 -395z" />
                                <path d="M3228 4018 c11 -18 108 -197 217 -398 109 -201 203 -371 209 -378 9 -9 106 -12 444 -10 l432 3 -461 408 -461 407 -200 0 -200 0 20 -32z" />
                                <path d="M517 3046 c13 -23 1727 -2096 1730 -2093 1 2 -185 476 -415 1053 l-418 1049 -452 3 c-384 2 -452 0 -445 -12z" />
                                <path d="M1600 3053 c0 -10 922 -2327 929 -2335 5 -5 296 713 933 2299 l18 43 -940 0 c-517 0 -940 -3 -940 -7z" />
                                <path d="M3627 2973 c-19 -49 -205 -509 -412 -1023 -448 -1112 -400 -989 -382 -970 8 8 394 470 857 1025 463 556 852 1020 863 1033 l20 22 -455 0 -456 0 -35 -87z" />
                            </g>
                        </svg>
                    } />
                    <PremiumFeature color="#009BF3" name="Faster API" description="Connect to our faster API and download faster!" icon={
                        <svg style={{ position: "relative", top: "50%", left: "50%", transform: "translate(-50%,-50%)", marginBottom: "2px", marginLeft: "1px" }} xmlns="http://www.w3.org/2000/svg" version="1.0" width="15px" height="15px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M4765 5113 c-724 -58 -1447 -342 -2070 -812 -144 -108 -230 -184 -400 -351 l-150 -148 -120 -6 c-594 -30 -1232 -308 -1668 -727 -83 -80 -87 -86 -87 -126 0 -32 7 -50 28 -73 l27 -31 428 -62 427 -62 -59 -67 c-67 -76 -80 -111 -57 -160 22 -45 1393 -1414 1430 -1428 46 -17 81 -3 154 60 l67 59 60 -417 c43 -298 65 -426 77 -444 24 -36 78 -53 123 -38 62 20 241 229 387 450 251 379 412 862 434 1295 l6 120 148 150 c222 226 345 376 508 622 414 621 662 1380 662 2021 0 108 -18 154 -66 172 -23 9 -194 11 -289 3z m-1002 -938 c207 -44 368 -205 412 -412 8 -37 15 -86 15 -108 0 -189 -125 -391 -292 -473 -71 -35 -177 -62 -243 -62 -188 0 -391 126 -473 292 -35 71 -62 177 -62 243 0 132 62 277 160 375 131 131 305 183 483 145z" />
                                <path d="M955 1699 c-122 -18 -237 -70 -340 -155 -135 -110 -298 -462 -511 -1101 -114 -342 -118 -363 -71 -410 47 -47 69 -43 408 70 640 213 993 377 1103 512 223 272 214 638 -22 887 -101 107 -236 176 -388 198 -79 11 -96 11 -179 -1z" />
                            </g>
                        </svg>
                    } />
                    <PremiumFeature color="#0067F3" name="More Platforms" description="Get access to even more platforms!" icon={
                        <svg style={{ position: "relative", top: "50%", left: "50%", transform: "translate(-50%,-50%)", marginBottom: "2px" }} xmlns="http://www.w3.org/2000/svg" version="1.0" width="15px" height="15px" viewBox="0 0 512.000000 512.000000" preserveAspectRatio="xMidYMid meet">
                            <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="white" stroke="none">
                                <path d="M3630 5075 c-139 -31 -266 -89 -369 -170 -31 -24 -220 -208 -420 -409 -322 -322 -362 -365 -340 -369 13 -3 69 -12 125 -20 115 -18 256 -62 359 -111 l70 -33 270 267 c320 317 331 324 485 325 153 0 169 -10 448 -288 190 -189 238 -243 263 -293 56 -114 48 -255 -21 -364 -16 -25 -375 -390 -797 -811 -724 -722 -772 -767 -833 -794 -55 -24 -79 -29 -150 -29 -75 0 -93 3 -154 32 -57 27 -93 56 -205 166 -81 80 -152 141 -176 151 -60 26 -159 25 -217 -4 -54 -26 -113 -87 -135 -140 -20 -45 -22 -143 -4 -196 20 -57 279 -319 387 -391 164 -109 297 -148 504 -148 207 0 341 39 504 148 120 81 1651 1616 1725 1729 60 93 103 202 126 316 21 103 16 301 -10 401 -22 84 -81 210 -135 291 -51 75 -441 473 -550 562 -83 67 -237 145 -340 172 -90 24 -324 29 -410 10z" />
                                <path d="M2280 3674 c-81 -14 -170 -39 -232 -65 -159 -65 -182 -87 -1034 -941 -511 -513 -814 -824 -838 -861 -50 -76 -91 -168 -118 -264 -31 -106 -33 -351 -4 -458 23 -88 81 -213 136 -296 56 -84 515 -543 599 -599 83 -55 208 -113 296 -136 109 -29 353 -27 460 4 107 31 226 89 305 150 36 28 229 215 429 415 322 323 362 366 340 370 -13 3 -71 12 -127 21 -118 18 -252 60 -356 111 l-70 35 -266 -263 c-146 -145 -281 -273 -300 -285 -101 -59 -239 -67 -346 -18 -49 23 -97 65 -292 259 -190 189 -238 243 -263 293 -56 114 -48 255 21 364 16 25 375 390 797 811 722 720 772 767 833 794 55 25 78 29 150 30 132 0 185 -30 358 -199 81 -78 154 -141 177 -151 52 -23 157 -23 208 -1 99 43 161 138 160 246 0 99 -19 128 -177 288 -197 200 -309 273 -492 322 -77 21 -292 35 -354 24z" />
                            </g>
                        </svg>
                    } />
                </div>
                <button onClick={this.destroy}>alright, i understand</button>
                <button onClick={this.destroy}>get premium</button>
            </div>
        )
    }
}

export class PremiumFeature extends React.Component {
    constructor(props) {
        super(props)

        this.feature = {
            name: props.name,
            description: props.description,
            icon: props.icon,
            iconColor: props.color
        }
    }

    render() {
        return (
            <div style={{ display: "flex", gap: "10px", padding: "10px 0" }}>
                <div style={{ background: this.feature.iconColor, borderRadius: "8px", width: "30px", height: "30px", margin: "auto 0" }}>
                    {this.feature.icon}
                </div>
                <div>
                    <h1 style={{ fontSize: "15px", userSelect: "none" }}>{this.feature.name}</h1>
                    <p style={{ fontSize: "12px" }}>{this.feature.description}</p>
                </div>
            </div>
        )
    }
}