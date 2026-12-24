// The <code> in https://<code>.goatcounter.com; empty = nothing is counted.
const GOATCOUNTER_CODE = 'temperature-07';

if (GOATCOUNTER_CODE) {
  const script = document.createElement('script');
  script.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  document.head.append(script);
}
