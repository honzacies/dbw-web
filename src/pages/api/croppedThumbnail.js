import axios from "axios";
import sharp from "sharp";

export default async function handler(Request, Response) {
    if (!Request.body.url) return Response.status(400).send({ error: "Invalid image" })
    if (Request.method !== "POST") return Response.status(400).send({ error: "Invalid method" })
    axios.get(Request.body.url, { responseType: "arraybuffer" }).then(async (image) => {
        Response.setHeader("Content-Type", image.headers["content-type"])

        const buffer = Buffer.from(image.data)
        const metadata = await sharp(buffer).metadata()

        const size = Math.min(metadata.width, metadata.height)

        const left = Math.floor((metadata.width - size) / 2)
        const top = Math.floor((metadata.height - size) / 2)

        const croppedImageBuffer = await sharp(buffer).extract({ width: size, height: size, left, top }).toFormat(image.headers["content-type"].split("/")[1]).toBuffer()
        Response.setHeader("Content-Length", croppedImageBuffer.length)
        Response.status(image.status).send(croppedImageBuffer)
    }).catch(e => {
        if (e) {
            Response.status(400).send({ error: `Error getting image: ${e}` })
        }
    })
}