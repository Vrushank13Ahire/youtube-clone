class LiveSocket {

    constructor(streamId) {

        this.streamId = streamId;

        const protocol =
            window.location.protocol === "https:" ? "wss" : "ws";

        this.socket = new WebSocket(
            `${protocol}://${window.location.host}/ws/live/${streamId}/`
        );

        this.socket.onopen = () => {
            console.log("✅ WebSocket Connected");
        };

        this.socket.onclose = () => {
            console.log("❌ WebSocket Closed");
        };

        this.socket.onerror = (error) => {
            console.error("WebSocket Error:", error);
        };

        this.socket.onmessage = (event) => {

            const data = JSON.parse(event.data);

            console.log("Received:", data);

            if (this.onMessage) {
                this.onMessage(data);
            }

        };

    }

    send(data) {

        if (this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(data));
        }

    }

}