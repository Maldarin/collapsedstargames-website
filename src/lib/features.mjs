/*
  Site feature switches.

  STATS_ENABLED is the ONE place player stats are turned on or off. Off: the Stats nav links and
  the Pants Rush "fastest crews" link are not rendered, and /nopas/stats/ redirects to /nopas/.
  The stats page, its styles and its checks stay in the repo, so turning stats back on is this
  value plus a deploy, once the stats service is running again.

  Shutdown and restart steps: docs/stats-and-bot-dormancy.md
*/
export const STATS_ENABLED = false;
