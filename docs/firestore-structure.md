# Future Firestore Structure

Recommended structure for later phases:

```text
users/{uid}
users/{uid}/accounts/{accountId}
users/{uid}/transactions/{transactionId}
users/{uid}/recurringBills/{billId}
users/{uid}/netWorthSnapshots/{snapshotId}
users/{uid}/aiQueryLogs/{queryId}
```

Phase 1 only writes `users/{uid}` for the configured allowed user. Denied users must not create profile documents or app data.
