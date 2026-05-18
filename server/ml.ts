import * as tf from "@tensorflow/tfjs-node";

export async function getLSTMForecast(prices: number[]) {
    // Simplified LSTM Implementation
    // normalize data
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const normalized = prices.map(p => (p - min) / (max - min));

    const lookback = 60;
    const X: number[][] = [];
    const y: number[] = [];

    for (let i = lookback; i < normalized.length; i++) {
        X.push(normalized.slice(i - lookback, i));
        y.push(normalized[i]);
    }

    const xs = tf.tensor3d(X.map(row => row.map(val => [val])), [X.length, lookback, 1]);
    const ys = tf.tensor2d(y, [y.length, 1]);

    const model = tf.sequential();
    model.add(tf.layers.lstm({ units: 50, inputShape: [lookback, 1], returnSequences: false }));
    model.add(tf.layers.dense({ units: 1 }));

    model.compile({ optimizer: "adam", loss: "meanSquaredError" });

    // Training for few epochs for quick inference in dev environment
    await model.fit(xs, ys, { epochs: 5, batchSize: 32, verbose: 0 });

    // Predict next 7 days
    let lastWindow = normalized.slice(-lookback);
    const predictions = [];

    for (let i = 0; i < 7; i++) {
        const input = tf.tensor3d([lastWindow.map(val => [val])], [1, lookback, 1]);
        const pred = model.predict(input) as tf.Tensor;
        const predVal = (await pred.data())[0];
        predictions.push(predVal * (max - min) + min);
        
        lastWindow.shift();
        lastWindow.push(predVal);
    }

    // Cleanup tensors
    xs.dispose();
    ys.dispose();
    model.dispose();

    return predictions;
}
