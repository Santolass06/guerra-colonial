export async function runProofLifecycle({ start, run, cleanup, statusFor, onEvidence, writeEvidence, writeFailure, onFailure }) {
  let cleanupAttempted = false;
  const cleanupOnce = async () => {
    if (cleanupAttempted) return;
    cleanupAttempted = true;
    await cleanup();
  };
  let outcome;
  let status;
  try {
    await start();
    outcome = await run();
    await cleanupOnce();
    status = statusFor(outcome);
    if (status !== 'complete' && status !== 'failed') throw new Error('evidence status is invalid');
    await onEvidence?.(outcome, status);
  } catch (error) {
    let failure = error;
    try {
      await cleanupOnce();
    } catch (cleanupError) {
      failure = new AggregateError([error, cleanupError], 'proof and cleanup failed');
    }
    let invalidationFailed = false;
    try {
      await writeFailure(failure);
    } catch (statusError) {
      failure = new AggregateError([failure, statusError], 'proof failure status write failed');
      invalidationFailed = true;
    }
    await onFailure?.(failure);
    if (invalidationFailed) throw failure;
    return { status: 'failed', error: failure };
  }
  const written = await writeEvidence(outcome, status);
  return { status, outcome, written };
}
