import axios from "axios";

const apiUrl = "http://45.90.13.59:6666"

export default async function handler(Request, Response) {
    if(Request.method !== "GET") return Response.send({ error: "Invalid method" })
    const serverInfo = await axios.get(`${apiUrl}/server-info`)
    Response.send(serverInfo.data)
}
