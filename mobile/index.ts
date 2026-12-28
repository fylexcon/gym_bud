import { registerRootComponent } from 'expo';
import AppRoot from './src/AppRoot';

// The modular app in src/ talks to the production API on Render.
// App.tsx is the earlier single-file prototype (local API only).
registerRootComponent(AppRoot);
