
console.log("===== NEW BROADCAST.JS LOADED =====");
let socket = null;
let peerConnection = null;
let localStream = null;

const configuration = {
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
};


async function handleMessage(data) {

    console.log("Message Received:", data);

    switch (data.type) {

        case "connected":
            console.log("Connected to signaling server");
            break;

        case "user_joined":

            console.log("Viewer Joined:", data.client_id);

            console.log("peerConnection =", peerConnection);

            if (!peerConnection) {
                console.error("Peer connection is NULL");
                break;
            }

            console.log("Creating offer...");

            const offer = await peerConnection.createOffer();

            console.log("Offer created:", offer);

            await peerConnection.setLocalDescription(offer);

            console.log("Sending offer...");

            socket.send({
                type: "offer",
                offer: offer
            });

            console.log("Offer sent");

            break;

        case "answer":
            console.log("Answer received");

            await peerConnection.setRemoteDescription(
                new RTCSessionDescription(data.answer)
            );

            break;

        case "stream_ended":

            console.log("===== STREAM ENDED CASE EXECUTED =====");

            if (peerConnection) {
                peerConnection.close();
                peerConnection = null;
            }

            const remoteVideo = document.getElementById("remoteVideo");

            if (remoteVideo) {
                remoteVideo.pause();
                remoteVideo.srcObject = null;
            }

            document.getElementById("streamEndedOverlay").style.display = "flex";



            document.body.innerHTML = `
        <div style="
            display:flex;
            justify-content:center;
            align-items:center;
            height:100vh;
            font-size:32px;
            font-weight:bold;
        ">
            Stream has ended
        </div>
    `;

            setTimeout(() => {
                window.location.href = `/end/${STREAM_ID}/`;
            }, 2000);


            break;

        case "ice_candidate":
            console.log("ICE Candidate received");

            if (peerConnection) {
                await peerConnection.addIceCandidate(
                    new RTCIceCandidate(data.candidate)
                );
            }

            break;

    }

}

async function startCamera() {
    try {
        console.log("Requesting camera...");

        localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        console.log("Camera started successfully");

        const localVideo = document.getElementById("localVideo");
        localVideo.srcObject = localStream;

        createPeer();

    } catch (err) {
        console.error("getUserMedia failed");
        console.error("Name:", err.name);
        console.error("Message:", err.message);
        console.error(err);
    }
}

async function shareScreen() {

    localStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
    });

    const localVideo = document.getElementById("localVideo");

    localVideo.srcObject = localStream;

    createPeer();

}

function connectSocket(streamId) {

    socket = new LiveSocket(streamId);

    socket.onMessage = handleMessage;

}

function createPeer(streamId) {
    peerConnection = new RTCPeerConnection(configuration);
    localStream.getTracks().forEach(track => {
        console.log("Adding track:", track.kind);
        peerConnection.addTrack(track, localStream);
    });



    peerConnection.ontrack = (event) => {
        if (event.streams[0]) {
            const remoteVideo = document.getElementById("remoteVideo");
            remoteVideo.srcObject = event.streams[0];

            // Send the received stream to the other peers
            this.send({
                type: "stream",
                stream: event.streams[0]
            });
        }
    };

    peerConnection.onnegotiationneeded = () => {
        // Negotiate the peer connection parameters
        peerConnection.createOffer({}).then((offer) => {
            return peerConnection.setLocalDescription(new RTCSessionDescription({
                type: "offer",
                sdp: offer
            }));
        }).then(() => {
            this.send({
                type: "offer",
                sdp: peerConnection.localDescription.sdp
            });
        });
    };

}

function endStream() {

    // Stop camera/screen
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        localStream = null;
    }

    // Close peer connection
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }

    // Clear local preview
    const localVideo = document.getElementById("localVideo");
    if (localVideo) {
        localVideo.srcObject = null;
    }

    // Notify viewers
    socket.send({
        type: "stream_ended"
    });

    alert("Stream Ended Successfully!!!");

    setTimeout(() => {
        window.location.href = `/end/${STREAM_ID}/`;
    }, 300);

}



connectSocket(STREAM_ID);

document.getElementById("cameraBtn").onclick = startCamera;
document.getElementById("screenBtn").onclick = shareScreen;
document.getElementById("endStreamBtn").addEventListener("click", endStream);


window.addEventListener("beforeunload", () => {

    if (socket) {
        socket.send({
            type: "end_stream"
        });
    }

});