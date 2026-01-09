# AIUpTo Ping Examples

This document shows common usage patterns for AIUpTo Ping with Claude Code.

## Basic Notification

Send a simple notification when a task completes:

```typescript
// In Claude Code
await ping.notify_user({
  message: "✅ Database migration completed successfully!",
  userId: "user@company.com"
});
```

## Wait for Approval

Ask for user approval before proceeding:

```typescript
// Notify user about the plan
const result = await ping.notify_user({
  message: "I'm about to deploy the application to production. Please review the changes and respond when ready.",
  userId: "devops@company.com"
});

// Wait for their response
const response = await ping.wait_for_response({
  conversationId: result.conversationId,
  timeoutMs: 600000 // 10 minutes
});

if (response.toLowerCase().includes("approved") || response.toLowerCase().includes("yes")) {
  // Proceed with deployment
} else {
  // Cancel deployment
}
```

## Structured Decision Making

Present multiple options to the user:

```typescript
const decision = await ping.ask_decision({
  conversationId: conversationId,
  question: "The tests are failing. How should I proceed?",
  options: [
    {
      id: "fix_tests",
      label: "Fix Tests",
      description: "I'll analyze and fix the failing tests"
    },
    {
      id: "skip_tests",
      label: "Skip Tests",
      description: "Deploy anyway (not recommended)"
    },
    {
      id: "rollback",
      label: "Rollback",
      description: "Revert to the previous version"
    }
  ],
  timeout: 300000
});

switch (decision.selectedOptionId) {
  case "fix_tests":
    // Analyze and fix tests
    break;
  case "skip_tests":
    // Deploy with warning
    break;
  case "rollback":
    // Revert changes
    break;
}
```

## Multi-step Workflow

Chain multiple interactions for complex workflows:

```typescript
// Step 1: Notify about starting
const conversation = await ping.notify_user({
  message: "🚀 Starting deployment process...",
  userId: "team-lead@company.com"
});

try {
  // Do some work...
  await runTests();

  // Step 2: Ask for environment choice
  const envDecision = await ping.ask_decision({
    conversationId: conversation.conversationId,
    question: "Tests passed! Which environment should I deploy to?",
    options: [
      { id: "staging", label: "Staging", description: "Deploy to staging first" },
      { id: "production", label: "Production", description: "Deploy directly to production" }
    ]
  });

  // Deploy to chosen environment
  await deployTo(envDecision.selectedOptionId);

  // Step 3: Final notification
  await ping.notify_user({
    conversationId: conversation.conversationId,
    message: `✅ Successfully deployed to ${envDecision.selectedOption.label}!`
  });

} catch (error) {
  // Step 4: Error notification
  await ping.notify_user({
    conversationId: conversation.conversationId,
    message: `❌ Deployment failed: ${error.message}`
  });
} finally {
  // Step 5: Clean up
  await ping.end_conversation({
    conversationId: conversation.conversationId
  });
}
```

## Error Handling

Handle timeouts and errors gracefully:

```typescript
try {
  const response = await ping.wait_for_response({
    conversationId: conversationId,
    timeoutMs: 120000 // 2 minutes
  });

  // Process response

} catch (error) {
  if (error.message.includes('Timeout')) {
    // Handle timeout - maybe send a reminder
    await ping.notify_user({
      conversationId: conversationId,
      message: "⏰ Still waiting for your response. Please reply when you can."
    });
  } else {
    // Handle other errors
    console.error('Ping error:', error);
  }
}
```

## Best Practices

### 1. Use Descriptive Messages
```typescript
// Good
await ping.notify_user({
  message: "🔍 Code review completed. Found 3 issues that need attention:\n1. Security vulnerability in auth.js:42\n2. Performance issue in database.js:156\n3. Missing error handling in api.js:89"
});

// Avoid
await ping.notify_user({
  message: "Done"
});
```

### 2. Set Appropriate Timeouts
```typescript
// For urgent decisions (5 minutes)
const urgentDecision = await ping.ask_decision({
  // ...
  timeout: 300000
});

// For non-urgent approvals (30 minutes)
const approval = await ping.wait_for_response({
  // ...
  timeoutMs: 1800000
});
```

### 3. Always Clean Up Conversations
```typescript
const conversation = await ping.notify_user({...});

try {
  // Do work...
} finally {
  await ping.end_conversation({
    conversationId: conversation.conversationId
  });
}
```

### 4. Provide Context in Decision Options
```typescript
await ping.ask_decision({
  question: "Database migration will take 15 minutes and require downtime. Proceed?",
  options: [
    {
      id: "proceed",
      label: "Proceed Now",
      description: "Start migration immediately (15min downtime)"
    },
    {
      id: "schedule",
      label: "Schedule Later",
      description: "Schedule for maintenance window (tonight 2 AM)"
    },
    {
      id: "cancel",
      label: "Cancel",
      description: "Cancel migration and review approach"
    }
  ]
});
```

## Integration Patterns

### With CI/CD Pipelines
Use Ping to add human gates in automated pipelines:

```typescript
// In your deployment script
if (isProductionDeploy) {
  const approval = await ping.ask_decision({
    question: `Ready to deploy ${version} to production?`,
    options: [
      { id: "deploy", label: "Deploy", description: "Proceed with production deployment" },
      { id: "abort", label: "Abort", description: "Cancel deployment" }
    ]
  });

  if (approval.selectedOptionId !== "deploy") {
    process.exit(1);
  }
}
```

### With Monitoring Systems
Alert humans when automated systems need attention:

```typescript
// In your monitoring script
if (errorRate > threshold) {
  await ping.notify_user({
    message: `🚨 High error rate detected: ${errorRate}%\nService: ${serviceName}\nTime: ${new Date().toISOString()}`,
    userId: "oncall@company.com"
  });
}
```