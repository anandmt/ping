# Notify User

Send a notification message to a user via Microsoft Teams.

Use the `notify_user` MCP tool to send a message and optionally create a new conversation.

## Usage

```
/aiupto-ping:notify
```

This command will help you:
- Send notification messages to users
- Create new conversations
- Set custom timeouts for message delivery

## Example

After running this command, you can use the MCP tool like:

```json
{
  "tool": "notify_user",
  "arguments": {
    "message": "Task completed successfully!",
    "userId": "user@company.com"
  }
}
```

## Parameters

- `message` (required): The notification message to send
- `conversationId` (optional): Existing conversation ID
- `userId` (optional): Target user ID (uses default if not provided)
- `timeout` (optional): Timeout in milliseconds