import React from "react"
import styles from "../page.module.css";

export class LoadingRing extends React.Component {
    constructor(props) {
        super(props)
    }

    render() {
        return (
            <div className={styles.loadingRing}></div>
        )
    }
}