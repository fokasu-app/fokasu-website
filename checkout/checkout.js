/* global Paddle */
(() => {
  "use strict";

  const status = document.getElementById("checkout-status");
  const spinner = document.querySelector(".checkout-spinner");
  function show(message) {
    spinner.hidden = true;
    status.textContent = message;
  }

  const transactions = new URLSearchParams(window.location.search).getAll("_ptxn");
  if (transactions.length !== 1 || !/^txn_[a-z0-9]{26}$/.test(transactions[0])) {
    show("This checkout link is missing or invalid. Open a new link from Fokasu or your Paddle email.");
    return;
  }

  status.textContent = "Preparing secure checkout…";
  spinner.hidden = false;

  // Public Paddle.js client-side token for the Fokasu live account.
  const clientToken = "live_ab1ee0fb87013c86d64f0c6e17e";
  const script = document.createElement("script");
  script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
  script.onerror = () => show("Secure checkout could not load. Check your connection and reload this page.");
  script.onload = () => {
    let completed = false;
    try {
      // Paddle.js opens the transaction from _ptxn after initialization.
      Paddle.Initialize({
        token: clientToken,
        eventCallback(event) {
          if (completed) return;

          switch (event.name) {
            case "checkout.loaded":
              show("Complete checkout in the Paddle window.");
              break;
            case "checkout.completed":
              completed = true;
              show("Checkout complete. Return to Fokasu to check your billing status.");
              break;
            case "checkout.closed":
              show("Checkout closed. Check your billing status in Fokasu before trying again.");
              break;
            case "checkout.error":
            case "checkout.payment.failed":
              show("Checkout could not finish. Check the Paddle window or return to Fokasu to retry.");
              break;
          }
        }
      });
    } catch (_) {
      show("Secure checkout could not start. Reload this page to try again.");
    }
  };
  document.head.appendChild(script);
})();
