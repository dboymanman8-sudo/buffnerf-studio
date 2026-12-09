import {Config} from '@remotion/cli/config';
// Locally (this sandbox) set LOCAL_CHROME=/usr/bin/google-chrome. In CI, Remotion downloads its own headless shell.
if (process.env.LOCAL_CHROME) Config.setBrowserExecutable(process.env.LOCAL_CHROME);
Config.setChromiumOpenGlRenderer('swangle');
