import React from "react"
import styles from "../page.module.css";

export class DownloadError extends React.Component {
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
          <div className={styles.downloadErrorImage}>
            <img src={this.error.emoji}></img>
          </div>
          <div className={styles.downloadErrorTitle}>
            <h1>Uh oh...</h1>
            <p>{this.error.error}</p>
          </div>
          <button onClick={this.destroy}>alright, i understand</button>
        </div>
      )
    }
  }