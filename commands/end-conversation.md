# End Conversation

End a conversation and clean up resources.

Use the `end_conversation` MCP tool to properly close conversations and free up memory.

## Usage

```
/aiupto-ping:end-conversation
```

This command helps you:
- Clean up conversation resources
- Send farewell messages
- Free up memory and state

## Example

After running this command, you can use the MCP tool like:

```json
{
  "tool": "end_conversation",
  "arguments": {
    "conversationId": "conversation-id"
  }
}
```

## Parameters

- `conversationId` (required): The conversation ID to end

## Notes

- Always call this when you're done with a conversation
- Sends a polite farewell message to the user
- Cleans up internal state and pending timeouts
- Good practice for resource management