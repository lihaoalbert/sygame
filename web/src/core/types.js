// @ts-check
/**
 * 类型定义（通过 JSDoc 注释）。
 * @typedef {Object} Video
 * @property {string} id
 * @property {string} title
 * @property {string} url
 * @property {number} duration
 * @property {boolean} [ai_generated]
 * @property {boolean} [is_hidden]
 * @property {boolean} [unlock_ad]
 * @property {string|null} [next_video]
 *
 * @typedef {Object} BranchOption
 * @property {string} label
 * @property {string} to_video
 *
 * @typedef {Object} Branch
 * @property {string} id
 * @property {string} from_video
 * @property {number} trigger_time
 * @property {BranchOption[]} options
 *
 * @typedef {Object} Ending
 * @property {string} id
 * @property {boolean} [is_hidden]
 * @property {boolean} [unlock_ad]
 *
 * @typedef {Object} AdConfig
 * @property {{per_slot_interval_seconds:number, per_game_max:number, per_day_max:number}} frequency_cap
 * @property {Object.<string, {type: string}>} [slots]
 *
 * @typedef {Object} GameConfig
 * @property {string} version
 * @property {string} checksum
 * @property {string} signature
 * @property {string} min_app_version
 * @property {string} start_video
 * @property {Video[]} videos
 * @property {Branch[]} branches
 * @property {Ending[]} endings
 * @property {AdConfig} ad_config
 *
 * @typedef {Object} GameState
 * @property {string|null} currentVideoId
 * @property {string[]} branchHistory
 * @property {string[]} unlockedEndings
 * @property {number} lastUpdated
 */

export {};
