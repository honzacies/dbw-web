import axios from "axios";

const apiUrl = "http://45.90.13.59:6666"

export default async function handler(Request, Response) {
    if(Request.method !== "POST") return Response.send({ error: "Invalid method" })
    const identify = await axios.post(`${apiUrl}/identify`, Request.body)
    Response.send(identify.data)
}
