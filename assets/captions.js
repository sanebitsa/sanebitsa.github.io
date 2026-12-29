// Generated from the local VTT files by refresh_media.py.
const captions = {
  "01": [
    [
      0.0,
      4.75,
      "When three stops share one line, how do you know they all moved?"
    ],
    [
      4.75,
      9.375,
      "I arm the short. FuBot opens with eight contracts."
    ],
    [
      9.375,
      13.0,
      "Four more fill with their own stop and target."
    ],
    [
      13.0,
      16.75,
      "Two more fill. Three stops now protect fourteen contracts."
    ],
    [
      16.75,
      21.25,
      "The +1 fails generation validation. The position stays at fourteen."
    ],
    [
      21.25,
      26.5,
      "Maximum favorable excursion, or MFE, tracks the largest move in our favor."
    ],
    [
      26.5,
      31.5,
      "At 30 points of MFE, all three stops move to breakeven for the whole position."
    ],
    [
      31.5,
      36.0,
      "The ledger confirms all three changes in just over 267 milliseconds."
    ],
    [
      36.0,
      40.125,
      "At 50 points of MFE, FuBot trails using completed one-minute bars."
    ],
    [
      40.125,
      43.5,
      "All three stops now sit at 28,162.25."
    ],
    [
      43.5,
      48.0,
      "The next bar proposes 28,142. No broker update confirms the change."
    ],
    [
      48.0,
      51.5,
      "The last broker-confirmed stop remains at 28,162.25."
    ],
    [
      51.5,
      55.25,
      "The trigger is 28,162.25. All three orders fill at 28,164.00."
    ],
    [
      55.25,
      60.0,
      "FuBot releases ownership only after reconciling the position and all orders."
    ]
  ],
  "02": [
    [
      0.0,
      5.0,
      "When does a 15-bar exit timer begin? At the signal, order submission, or fill?"
    ],
    [
      5.0,
      9.625,
      "My first signal allows four ticks of chase and six retries in 20 seconds."
    ],
    [
      9.625,
      14.25,
      "Each retry waits for the old limit and its attached stop to cancel."
    ],
    [
      14.25,
      18.5,
      "All seven pairs cancel unfilled. FuBot releases ownership."
    ],
    [
      18.5,
      24.0,
      "I send another signal. The second recording begins after the first replacement."
    ],
    [
      24.0,
      28.125,
      "Watch the sell limit disappear and return at 28,113."
    ],
    [
      28.125,
      32.625,
      "The first confirmed fill starts the clock. I\u2019m now short one MNQ contract."
    ],
    [
      32.625,
      36.5,
      "A 100-point stop protects the short. There\u2019s no profit target."
    ],
    [
      36.5,
      41.5,
      "The fill comes partway through a minute. Only full one-minute bars count."
    ],
    [
      41.5,
      46.25,
      "Counting full bars takes us past 15:00. FuBot asks to close at 15:21."
    ],
    [
      46.25,
      48.625,
      "FuBot closes with the stop in place."
    ],
    [
      48.625,
      51.75,
      "The position is flat. The stop is still visible."
    ],
    [
      51.75,
      55.75,
      "FuBot confirms the stop cancellation and reconciles both records."
    ],
    [
      55.75,
      60.0,
      "Only then does FuBot release ownership for the next signal."
    ]
  ],
  "03": [
    [
      0.0,
      4.25,
      "To prove a fix, I first need a test that fails the same way."
    ],
    [
      4.25,
      8.25,
      "First, FuBot moved one protective stop and left the other behind."
    ],
    [
      8.25,
      12.25,
      "Then a timed exit removed protection but left the position open."
    ],
    [
      12.25,
      17.5,
      "Seven entries and their stops canceled. No fills. FuBot still blocked my next signal."
    ],
    [
      17.5,
      21.5,
      "My unit tests missed the third bug. Matching timestamps hid it."
    ],
    [
      21.5,
      26.25,
      "I ran both FuBot binaries against MockStepX with identical strategy settings."
    ],
    [
      26.25,
      30.25,
      "MockStepX kept two orders open after the position closed."
    ],
    [
      30.25,
      34.75,
      "Back to bug three. REST kept microseconds. The stream kept milliseconds."
    ],
    [
      34.75,
      38.75,
      "FuBot missed the match, kept the lock and blocked the signal."
    ],
    [
      38.75,
      43.25,
      "I matched times to the millisecond only for the same canceled order."
    ],
    [
      43.25,
      47.0,
      "I replayed the same five-minute timeout with both builds."
    ],
    [
      47.0,
      51.5,
      "Both ownership records now cleared before the next signal arrived."
    ],
    [
      51.5,
      55.75,
      "The patched build accepted the signal. The simulated order filled."
    ],
    [
      55.75,
      60.0,
      "After the exit, both systems agreed. No position. No working orders."
    ]
  ]
};
