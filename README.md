# GroundTruth. Did the money become a road?

**Live:** https://groundtruth-demo-three.vercel.app

![A budget page being pulled off a plot of land](src/og.jpg)

A budget page lies over a piece of land. Guess whether the project is really there, then pull the page off and look.

- Twelve sample projects on 3D land: finished, half built, abandoned, empty, and two that nobody can judge
- What each kind of proof says: the document, the sky, a photo, and a person who went there
- A checker that reads any budget line and marks the words that make it possible, or impossible, to check
- 58 real budget lines from Tracka and BudgIT reports, coded by hand

The places, projects and contractors in the first part are invented. The 58 lines are real.

## How good is the checker?

It is a set of rules, not a trained model. The first version, written before scoring, agreed with a person on 46 of 58 lines. Two fixes raised that to 56 of 58 on the same lines, so the real number is probably lower. It needs a test on new lines.

## Run it

```
npm install
npm run build   # makes dist/index.html
npm test
```

JavaScript, three.js and esbuild. A phone that cannot draw in 3D gets a drawn aerial picture instead.
