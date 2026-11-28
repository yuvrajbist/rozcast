async function checkProduction(origin) {
  if (!origin) throw new Error('Usage: pnpm inngest:check-production https://<production-domain>');

  const url = new URL(origin);
  if (url.protocol !== 'https:' || url.href !== `${url.origin}/`) {
    throw new Error('Provide the HTTPS origin of the production deployment.');
  }

  const response = await fetch(new URL('/api/inngest', url), {
    redirect: 'manual',
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`/api/inngest returned HTTP ${response.status}. Check the deployment URL and deployment protection.`);
  }

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('/api/inngest did not return Inngest inspection JSON.');
  }

  const inspection = await response.json();
  if (inspection?.mode !== 'cloud') throw new Error('Inngest is not running in cloud mode. Check INNGEST_DEV.');
  if (inspection.has_signing_key !== true || inspection.has_event_key !== true) {
    throw new Error('The deployment is missing an Inngest signing key or event key.');
  }
  if (!Number.isInteger(inspection.function_count) || inspection.function_count !== 2) {
    throw new Error('Expected two served functions for the catalogue scheduler and generation worker.');
  }

  console.log(`Inngest endpoint passed preflight in cloud mode with ${inspection.function_count} served functions.`);
  console.log('Confirm the production sync and scheduled runs in the Inngest dashboard.');
}

try {
  await checkProduction(process.argv[2]);
} catch (error) {
  console.error(`Inngest preflight failed. ${error.message}`);
  process.exitCode = 1;
}
