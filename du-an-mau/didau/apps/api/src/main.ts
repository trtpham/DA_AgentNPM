import { createApp } from './app';
import { config } from './common/config';

void createApp().then((app) => app.listen(config.port, '0.0.0.0'));
