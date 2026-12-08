#include "../include/HunterEngine.h"
#include "../include/PathFinder.h"
#include <algorithm>
#include <cmath>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static float normalizeAngle(float angle) {
    while (angle > M_PI) angle -= 2.0f * static_cast<float>(M_PI);
    while (angle < -M_PI) angle += 2.0f * static_cast<float>(M_PI);
    return angle;
}

void HunterEngine::initialize(const std::vector<HunterDefinition>& hunterDefs, bool hasTreasure, const Position& treasurePosition) {
    hunters.clear();
    soundEvents.clear();
    hasTreasureFlag = hasTreasure;
    treasurePos = treasurePosition;
    treasureState = TreasureState::AVAILABLE;
    escapePhaseFlag = false;
    playerCaughtFlag = false;

    for (const auto& def : hunterDefs) {
        RuntimeHunter h;
        h.id = def.id;
        h.role = def.role;
        h.x = static_cast<float>(def.startPosition.x);
        h.y = static_cast<float>(def.startPosition.y);
        h.gridX = def.startPosition.x;
        h.gridY = def.startPosition.y;
        h.facingAngle = 0.0f;
        h.state = HunterState::PATROL;
        h.patrolRoute = def.patrolRoute;
        h.currentPatrolIndex = 0;
        h.pathIndex = 0;
        h.targetPos = def.startPosition;
        h.lastKnownPlayerPos = {-1, -1};
        h.soundInvestigatePos = {-1, -1};
        h.hasSoundTarget = false;
        h.stateTimer = 0.0f;
        h.alertProgress = 0.0f;
        h.moveSpeed = def.moveSpeed;
        h.initialPos = def.startPosition;
        h.initialSpeed = def.moveSpeed;

        if (!h.patrolRoute.empty()) {
            h.targetPos = h.patrolRoute[0];
        }

        hunters.push_back(h);
    }
}

void HunterEngine::reset() {
    soundEvents.clear();
    treasureState = TreasureState::AVAILABLE;
    escapePhaseFlag = false;
    playerCaughtFlag = false;

    for (auto& h : hunters) {
        h.x = static_cast<float>(h.initialPos.x);
        h.y = static_cast<float>(h.initialPos.y);
        h.gridX = h.initialPos.x;
        h.gridY = h.initialPos.y;
        h.facingAngle = 0.0f;
        h.state = HunterState::PATROL;
        h.currentPatrolIndex = 0;
        h.path.clear();
        h.pathIndex = 0;
        h.lastKnownPlayerPos = {-1, -1};
        h.soundInvestigatePos = {-1, -1};
        h.hasSoundTarget = false;
        h.stateTimer = 0.0f;
        h.alertProgress = 0.0f;
        h.moveSpeed = h.initialSpeed;

        if (!h.patrolRoute.empty()) {
            h.targetPos = h.patrolRoute[0];
        }
    }
}

bool HunterEngine::hasLineOfSight(const Maze& maze, float hx, float hy, int px, int py) const {
    float targetX = static_cast<float>(px);
    float targetY = static_cast<float>(py);

    float dx = targetX - hx;
    float dy = targetY - hy;
    float dist = std::hypot(dx, dy);

    if (dist < 0.2f) return true;

    // Raycast in small increments
    int steps = static_cast<int>(dist / 0.2f) + 1;
    for (int i = 1; i < steps; ++i) {
        float t = static_cast<float>(i) / static_cast<float>(steps);
        float rx = hx + dx * t;
        float ry = hy + dy * t;
        int cx = static_cast<int>(std::round(rx));
        int cy = static_cast<int>(std::round(ry));

        if (!maze.isInsideBounds(cx, cy) || !maze.isWalkable(cx, cy)) {
            return false;
        }
    }
    return true;
}

bool HunterEngine::checkVision(const RuntimeHunter& hunter, const Position& playerPos, const Maze& maze) const {
    float dx = static_cast<float>(playerPos.x) - hunter.x;
    float dy = static_cast<float>(playerPos.y) - hunter.y;
    float dist = std::hypot(dx, dy);

    if (dist > VISION_MAX_RANGE) return false;

    // Immediate proximity awareness (player is right next to hunter)
    if (dist <= CLOSE_AWARENESS_DIST) {
        return hasLineOfSight(maze, hunter.x, hunter.y, playerPos.x, playerPos.y);
    }

    // Vision cone field-of-view check
    float angleToPlayer = std::atan2(dy, dx);
    float diff = std::abs(normalizeAngle(angleToPlayer - hunter.facingAngle));
    if (diff > (VISION_FOV_RADIANS * 0.5f)) {
        return false;
    }

    // Raycasting check through geometry
    return hasLineOfSight(maze, hunter.x, hunter.y, playerPos.x, playerPos.y);
}

void HunterEngine::planPathTo(RuntimeHunter& hunter, const Position& target, const Maze& maze) {
    std::vector<Position> newPath;
    Position startPos = {hunter.gridX, hunter.gridY};
    if (PathFinder::findPath(maze, startPos, target, newPath)) {
        hunter.path = newPath;
        hunter.pathIndex = (hunter.path.size() > 1) ? 1 : 0;
        hunter.targetPos = target;
    }
}

Position HunterEngine::findNearestPatrolWaypoint(const RuntimeHunter& hunter, const Maze& maze) const {
    if (hunter.patrolRoute.empty()) {
        return {hunter.gridX, hunter.gridY};
    }
    int bestDist = 999999;
    Position bestPos = hunter.patrolRoute[0];
    for (const auto& wp : hunter.patrolRoute) {
        int d = std::abs(wp.x - hunter.gridX) + std::abs(wp.y - hunter.gridY);
        if (d < bestDist) {
            bestDist = d;
            bestPos = wp;
        }
    }
    return bestPos;
}

void HunterEngine::addSoundEvent(const Position& pos, float radius, float intensity, float lifetime) {
    soundEvents.push_back({pos, radius, intensity, lifetime});

    // Alert hunters in PATROL or SEARCH
    for (auto& h : hunters) {
        if (h.state == HunterState::PATROL || h.state == HunterState::SEARCH || h.state == HunterState::RETURN_TO_PATROL) {
            float dist = std::hypot(h.x - static_cast<float>(pos.x), h.y - static_cast<float>(pos.y));
            if (dist <= radius) {
                h.state = HunterState::SEARCH;
                h.soundInvestigatePos = pos;
                h.hasSoundTarget = true;
                h.stateTimer = SEARCH_DURATION;
            }
        }
    }
}

void HunterEngine::onPlayerMove(const Position& newPos) {
    // Normal walking sound disturbance
    addSoundEvent(newPos, 3.5f, 1.0f, 1.5f);
}

bool HunterEngine::canStealTreasure(const Position& playerPos) const {
    if (!hasTreasureFlag || treasureState == TreasureState::STOLEN) return false;
    return std::abs(playerPos.x - treasurePos.x) <= 1 && std::abs(playerPos.y - treasurePos.y) <= 1;
}

bool HunterEngine::stealTreasure(const Position& playerPos) {
    if (!canStealTreasure(playerPos)) return false;

    treasureState = TreasureState::STOLEN;
    escapePhaseFlag = true;

    // Massive alert sound event across the ruin
    addSoundEvent(treasurePos, 25.0f, 2.0f, 5.0f);

    // Alert all hunters to become more aggressive
    for (auto& h : hunters) {
        h.moveSpeed = h.initialSpeed * 1.25f; // Faster during escape phase

        if (h.role == HunterRole::TREASURE_GUARD) {
            // Guards aggressively converge on the treasure chamber
            h.state = HunterState::ALERT;
            h.stateTimer = 0.3f;
            h.soundInvestigatePos = treasurePos;
            h.lastKnownPlayerPos = playerPos;
        } else {
            // Other hunters become suspicious and investigate
            float dist = std::hypot(h.x - static_cast<float>(treasurePos.x), h.y - static_cast<float>(treasurePos.y));
            if (dist <= 22.0f) {
                h.state = HunterState::SEARCH;
                h.soundInvestigatePos = treasurePos;
                h.hasSoundTarget = true;
                h.stateTimer = SEARCH_DURATION + 2.0f;
            }
        }
    }

    return true;
}

void HunterEngine::update(float deltaSeconds, const Position& playerPos, const Maze& maze) {
    if (playerCaughtFlag) return;

    // Clamp delta time to avoid large jumps
    float dt = std::min(deltaSeconds, 0.1f);

    // Update sound events
    for (auto it = soundEvents.begin(); it != soundEvents.end(); ) {
        it->lifetime -= dt;
        if (it->lifetime <= 0.0f) {
            it = soundEvents.erase(it);
        } else {
            ++it;
        }
    }

    for (auto& h : hunters) {
        // Catch detection
        float distToPlayer = std::hypot(h.x - static_cast<float>(playerPos.x), h.y - static_cast<float>(playerPos.y));
        if (distToPlayer <= CATCH_RADIUS) {
            playerCaughtFlag = true;
            return;
        }

        bool seesPlayer = checkVision(h, playerPos, maze);

        // State Machine Transitions
        switch (h.state) {
            case HunterState::PATROL: {
                if (seesPlayer) {
                    h.state = HunterState::ALERT;
                    h.stateTimer = ALERT_DURATION;
                    h.alertProgress = 0.0f;
                    h.lastKnownPlayerPos = playerPos;
                    h.facingAngle = std::atan2(static_cast<float>(playerPos.y) - h.y, static_cast<float>(playerPos.x) - h.x);
                    break;
                }

                // Follow patrol path
                if (h.patrolRoute.empty()) break;

                if (h.path.empty() || h.pathIndex >= h.path.size()) {
                    h.currentPatrolIndex = (h.currentPatrolIndex + 1) % h.patrolRoute.size();
                    Position nextWp = h.patrolRoute[h.currentPatrolIndex];
                    planPathTo(h, nextWp, maze);
                }
                break;
            }

            case HunterState::ALERT: {
                h.stateTimer -= dt;
                h.alertProgress = std::clamp(1.0f - (h.stateTimer / ALERT_DURATION), 0.0f, 1.0f);

                // Turn towards player / last known position
                float targetAngle = std::atan2(static_cast<float>(h.lastKnownPlayerPos.y) - h.y,
                                               static_cast<float>(h.lastKnownPlayerPos.x) - h.x);
                h.facingAngle = targetAngle;

                if (seesPlayer) {
                    h.lastKnownPlayerPos = playerPos;
                }

                if (h.stateTimer <= 0.0f) {
                    if (seesPlayer || (h.lastKnownPlayerPos.x != -1)) {
                        h.state = HunterState::CHASE;
                        planPathTo(h, h.lastKnownPlayerPos, maze);
                    } else {
                        h.state = HunterState::SEARCH;
                        h.stateTimer = SEARCH_DURATION;
                    }
                }
                break;
            }

            case HunterState::CHASE: {
                if (seesPlayer) {
                    h.lastKnownPlayerPos = playerPos;
                    // Recalculate path if target changed
                    if (h.targetPos.x != playerPos.x || h.targetPos.y != playerPos.y || h.pathIndex >= h.path.size()) {
                        planPathTo(h, playerPos, maze);
                    }
                } else {
                    // Player broke line of sight! Continue to last known position
                    if (h.targetPos.x != h.lastKnownPlayerPos.x || h.targetPos.y != h.lastKnownPlayerPos.y) {
                        planPathTo(h, h.lastKnownPlayerPos, maze);
                    }
                    if (h.gridX == h.lastKnownPlayerPos.x && h.gridY == h.lastKnownPlayerPos.y) {
                        // Arrived at last known location — begin SEARCH
                        h.state = HunterState::SEARCH;
                        h.stateTimer = SEARCH_DURATION;
                        h.path.clear();
                        h.pathIndex = 0;
                        break;
                    }
                }
                break;
            }

            case HunterState::SEARCH: {
                if (seesPlayer) {
                    h.state = HunterState::ALERT;
                    h.stateTimer = 0.25f; // Faster alert reaction if already searching
                    h.lastKnownPlayerPos = playerPos;
                    break;
                }

                // If investigating sound, walk towards sound source
                if (h.hasSoundTarget) {
                    if (h.path.empty() || h.pathIndex >= h.path.size()) {
                        if (h.gridX != h.soundInvestigatePos.x || h.gridY != h.soundInvestigatePos.y) {
                            planPathTo(h, h.soundInvestigatePos, maze);
                        } else {
                            h.hasSoundTarget = false;
                        }
                    }
                }

                // Look around in searching pattern
                h.facingAngle = normalizeAngle(h.facingAngle + 1.8f * dt);
                h.stateTimer -= dt;

                if (h.stateTimer <= 0.0f) {
                    h.state = HunterState::RETURN_TO_PATROL;
                    Position nearestWp = findNearestPatrolWaypoint(h, maze);
                    planPathTo(h, nearestWp, maze);
                }
                break;
            }

            case HunterState::RETURN_TO_PATROL: {
                if (seesPlayer) {
                    h.state = HunterState::ALERT;
                    h.stateTimer = ALERT_DURATION * 0.7f;
                    h.lastKnownPlayerPos = playerPos;
                    break;
                }

                if (h.path.empty() || h.pathIndex >= h.path.size()) {
                    h.state = HunterState::PATROL;
                    // Resume patrol from nearest waypoint
                    for (size_t i = 0; i < h.patrolRoute.size(); ++i) {
                        if (h.patrolRoute[i].x == h.gridX && h.patrolRoute[i].y == h.gridY) {
                            h.currentPatrolIndex = i;
                            break;
                        }
                    }
                }
                break;
            }
        }

        // Execute smooth spatial movement along active path
        if (h.state != HunterState::ALERT && !h.path.empty() && h.pathIndex < h.path.size()) {
            Position nextCell = h.path[h.pathIndex];
            float tx = static_cast<float>(nextCell.x);
            float ty = static_cast<float>(nextCell.y);

            float dx = tx - h.x;
            float dy = ty - h.y;
            float dist = std::hypot(dx, dy);

            float activeSpeed = h.moveSpeed;
            if (h.state == HunterState::CHASE) {
                activeSpeed *= (escapePhaseFlag ? 1.4f : 1.25f);
            } else if (h.state == HunterState::SEARCH) {
                activeSpeed *= 0.85f;
            }

            float step = activeSpeed * dt;

            if (dist > 0.01f) {
                float targetAngle = std::atan2(dy, dx);
                // Smooth angle turning
                float angleDiff = normalizeAngle(targetAngle - h.facingAngle);
                h.facingAngle = normalizeAngle(h.facingAngle + angleDiff * std::min(1.0f, 10.0f * dt));
            }

            if (dist <= step) {
                h.x = tx;
                h.y = ty;
                h.gridX = nextCell.x;
                h.gridY = nextCell.y;
                h.pathIndex++;
            } else {
                h.x += (dx / dist) * step;
                h.y += (dy / dist) * step;
                h.gridX = static_cast<int>(std::round(h.x));
                h.gridY = static_cast<int>(std::round(h.y));
            }
        }
    }
}

const RuntimeHunter* HunterEngine::getHunter(int index) const {
    if (index >= 0 && index < static_cast<int>(hunters.size())) {
        return &hunters[index];
    }
    return nullptr;
}

float HunterEngine::getHunterX(int index) const {
    const auto* h = getHunter(index);
    return h ? h->x : 0.0f;
}

float HunterEngine::getHunterY(int index) const {
    const auto* h = getHunter(index);
    return h ? h->y : 0.0f;
}

HunterState HunterEngine::getHunterState(int index) const {
    const auto* h = getHunter(index);
    return h ? h->state : HunterState::PATROL;
}

HunterRole HunterEngine::getHunterRole(int index) const {
    const auto* h = getHunter(index);
    return h ? h->role : HunterRole::OUTER_PATROL;
}

float HunterEngine::getHunterFacingAngle(int index) const {
    const auto* h = getHunter(index);
    return h ? h->facingAngle : 0.0f;
}

float HunterEngine::getHunterAlertProgress(int index) const {
    const auto* h = getHunter(index);
    return h ? h->alertProgress : 0.0f;
}
