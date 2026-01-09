# Ask Decision

Present structured decision options to a user via Microsoft Teams.

Use the `ask_decision` MCP tool to show multiple choice options with descriptions.

## Usage

```
/aiupto-ping:ask-decision
```

This command helps you:
- Present multiple choice options to users
- Get structured responses with button clicks or text
- Set timeouts for decision making

## Example

After running this command, you can use the MCP tool like:

```json
{
  "tool": "ask_decision",
  "arguments": {
    "conversationId": "conversation-id",
    "question": "Which deployment environment?",
    "options": [
      {
        "id": "staging",
        "label": "Staging",
        "description": "Deploy to staging environment"
      },
      {
        "id": "production",
        "label": "Production",
        "description": "Deploy to production environment"
      }
    ]
  }
}
```

## Parameters

- `conversationId` (required): The conversation ID
- `question` (required): The question to ask
- `options` (required): Array of choice options with id, label, and description
- `timeout` (optional): Timeout in milliseconds