import axios from "axios";

export default async function handler(Request, Response) {
    if (!Request.body.url) return Response.status(400).send({ error: "Invalid image" })
    if (Request.method !== "POST") return Response.status(400).send({ error: "Invalid method" })
    axios.get(Request.body.url, { responseType: "arraybuffer" }).then(async (image) => {
        Response.setHeader("Content-Type", image.headers["content-type"])
        Response.setHeader("Content-Length", image.headers["content-length"])
        Response.status(image.status).send(image.data)
    }).catch(e => {
        if (e) {
            Response.status(400).send({ error: `Error getting image: ${e}` })
        }
    })
}