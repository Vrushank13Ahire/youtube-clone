import json
import uuid

from channels.generic.websocket import AsyncWebsocketConsumer


class LiveConsumer(AsyncWebsocketConsumer):

    async def connect(self):

        self.stream_id = self.scope["url_route"]["kwargs"]["stream_id"]

        self.room_group_name = f"live_{self.stream_id}"

        self.client_id = str(uuid.uuid4())

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        await self.send(text_data=json.dumps({
            "type": "connected",
            "client_id": self.client_id
        }))

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "user_joined",
                "client_id": self.client_id
            }
        )

    async def disconnect(self, close_code):

        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "user_left",
                "client_id": self.client_id
            }
        )

    async def receive(self, text_data):

        data = json.loads(text_data)

        data["sender"] = self.client_id

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "signal_message",
                "data": data
            }
        )

    async def signal_message(self, event):

        data = event["data"]

        if data["sender"] == self.client_id:
            return

        await self.send(
            text_data=json.dumps(data)
        )

    async def user_joined(self, event):

        if event["client_id"] == self.client_id:
            return

        await self.send(text_data=json.dumps({
            "type": "user_joined",
            "client_id": event["client_id"]
        }))

    async def user_left(self, event):

        if event["client_id"] == self.client_id:
            return

        await self.send(text_data=json.dumps({
            "type": "user_left",
            "client_id": event["client_id"]
        }))