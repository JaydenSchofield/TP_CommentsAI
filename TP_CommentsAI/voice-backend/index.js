const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { SpeechClient } = require('@google-cloud/speech');
const fs = require('fs');

const app = express();
const port = 3000;
const upload = multer({ dest: 'uploads/' });

app.use(cors());

const client = new SpeechClient({
  keyFilename: 'path/to/your/speech-api-service.json', // Update this path
});

app.post('/transcribe', upload.single('audio'), async (req, res) => {
  try {
    const audioBytes = fs.readFileSync(req.file.path).toString('base64');

    const [response] = await client.recognize({
      audio: { content: audioBytes },
      config: {
        encoding: 'LINEAR16',
        sampleRateHertz: 44100,
        languageCode: 'en-US',
      },
    });

    const transcription = response.results
      .map(result => result.alternatives[0].transcript)
      .join('\n');

    // Clean up the uploaded file
    fs.unlinkSync(req.file.path);

    res.json({ transcription });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error transcribing audio');
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
