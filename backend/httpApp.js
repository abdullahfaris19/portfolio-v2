import apiApp from './app.js'

import {
  env,
} from './config/env.js'

import {
  getDatabaseStatus,
} from './config/database.js'

import {
  createProductionApp,
} from './productionApp.js'

const serveFrontend =
  env.NODE_ENV === 'production' &&
  process.env.SERVE_FRONTEND === 'true'

const app = serveFrontend

  ? createProductionApp({

      apiApp,

      trustRenderProxy:
        Boolean(
          process.env.RENDER_EXTERNAL_URL
        ),

      isReady: () =>
        getDatabaseStatus().connected,

    })

  : apiApp

export default app