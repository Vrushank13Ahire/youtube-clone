let socket = null;
let peerConnection = null;

const configuration = {
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
};

function connectViewer(streamId) {

    socket = new LiveSocket(streamId);

    socket.onMessage = handleMessage;

}

async function handleMessage(data) {

    switch (data.type) {

        case "offer":

            await createAnswer(data.offer);

            break;

        case "ice_candidate":

            if (peerConnection) {

                await peerConnection.addIceCandidate(
                    new RTCIceCandidate(data.candidate)
                );

            }

            break;

        case "stream_ended":

            console.log("Stream ended.");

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

            break;

    }

}

async function createAnswer(offer) {

    console.log("Creating peer connection...");

    peerConnection = new RTCPeerConnection(configuration);

    const remoteVideo = document.getElementById("remoteVideo");

    peerConnection.ontrack = async (event) => {

        console.log("Track received:", event.track.kind);
        console.log("Streams:", event.streams);

        remoteVideo.srcObject = event.streams[0];

        try {
            await remoteVideo.play();
            console.log("Video is playing");
        } catch (e) {
            console.error(e);
        }

    };

    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            console.log("Sending ICE candidate");
            socket.send({
                type: "ice_candidate",
                candidate: event.candidate
            });
        }
    };

    console.log("Setting remote description...");
    await peerConnection.setRemoteDescription(
        new RTCSessionDescription(offer)
    );

    console.log("Creating answer...");
    const answer = await peerConnection.createAnswer();

    console.log("Setting local description...");
    await peerConnection.setLocalDescription(answer);

    console.log("Sending answer...");
    socket.send({
        type: "answer",
        answer: answer
    });

    console.log("Answer sent.");
}