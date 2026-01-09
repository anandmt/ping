# Wait for Response

Wait for a user response in an existing conversation.

Use the `wait_for_response` MCP tool to pause execution until the user replies.

## Usage

```
/aiupto-ping:wait-response
```

This command helps you:
- Wait for user input in ongoing conversations
- Set custom timeout periods
- Handle user responses programmatically

## Example

After running this command, you can use the MCP tool like:

```json
{
  "tool": "wait_for_response",
  "arguments": {
    "conversationId": "conversation-id",
    "timeoutMs": 300000
  }
}
```

## Parameters

- `conversationId` (required): The conversation ID to wait for response from
- `timeoutMs` (optional): Timeout in milliseconds (default: 300000 = 5 minutes)

## Notes

- This tool will block execution until a response is received or timeout occurs
- Use after sending a notification or question to get the user's reply
- Combine with `notify_user` for complete request-response workflows