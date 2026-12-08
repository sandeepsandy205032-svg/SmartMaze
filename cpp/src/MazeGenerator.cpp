#include "../include/MazeGenerator.h"
#include <algorithm>
#include <random>
#include <stack>
#include <stdexcept>
#include <queue>

MazeGenerator::MazeGenerator() : seed(12345), maxAttempts(100) {}

MazeGenerator::MazeGenerator(uint32_t randomSeed, int attemptsLimit) 
    : seed(randomSeed), maxAttempts(attemptsLimit) {}

uint32_t MazeGenerator::getSeed() const {
    return seed;
}

void MazeGenerator::setSeed(uint32_t newSeed) {
    seed = newSeed;
}

int MazeGenerator::getMaxAttempts() const {
    return maxAttempts;
}

bool MazeGenerator::generate(int reqWidth, int reqHeight, Maze& outMaze) {
    return generate(reqWidth, reqHeight, seed, outMaze, maxAttempts);
}

bool MazeGenerator::generate(int reqWidth, int reqHeight, uint32_t currentSeed, Maze& outMaze, int maxAttempts) {
    // 1. Normalize dimensions safely
    int finalW = std::max(5, reqWidth);
    int finalH = std::max(5, reqHeight);

    if (finalW % 2 == 0) finalW++;
    if (finalH % 2 == 0) finalH++;

    // For larger mazes (like 39x39), we use an asymmetric upscale:
    // Paths are 2 tiles wide, Walls are 1 tile thick.
    // A base coordinate x maps to: (x/2)*3 + (x%2)
    // The width of mapped cell x is: (x%2 == 0) ? 1 : 2.
    bool useUpscale = (finalW >= 21 && finalH >= 21);
    
    int baseW = finalW;
    int baseH = finalH;
    if (useUpscale) {
        baseW = ((finalW - 1) / 3) * 2 + 1;
        baseH = ((finalH - 1) / 3) * 2 + 1;
    }

    int upscaledW = useUpscale ? (((baseW - 1) / 2) * 3 + 1) : baseW;
    int upscaledH = useUpscale ? (((baseH - 1) / 2) * 3 + 1) : baseH;
    int offsetX = (finalW - upscaledW) / 2;
    int offsetY = (finalH - upscaledH) / 2;

    for (int attempt = 0; attempt < maxAttempts; ++attempt) {
        std::mt19937 rng(currentSeed + attempt);

        std::vector<std::vector<char>> baseGrid(baseH, std::vector<char>(baseW, '#'));

        // 2. Growing Tree Passage Carving
        struct Cell { int x; int y; };
        std::vector<Cell> active_cells;

        Cell startCell = {1, 1};
        baseGrid[startCell.y][startCell.x] = ' ';
        active_cells.push_back(startCell);

        const int dx[4] = {0, 0, -2, 2};
        const int dy[4] = {-2, 2, 0, 0};
        
        std::uniform_real_distribution<float> randFloat(0.0f, 1.0f);

        while (!active_cells.empty()) {
            // Pick cell: 75% newest (DFS) for long corridors, 25% random (Prim's) for high branching
            size_t idx = active_cells.size() - 1;
            if (randFloat(rng) < 0.25f) {
                std::uniform_int_distribution<size_t> distIdx(0, active_cells.size() - 1);
                idx = distIdx(rng);
            }
            
            Cell curr = active_cells[idx];
            std::vector<int> validDirs;
            for (int i = 0; i < 4; ++i) {
                int nx = curr.x + dx[i];
                int ny = curr.y + dy[i];
                if (nx > 0 && nx < baseW - 1 && ny > 0 && ny < baseH - 1) {
                    if (baseGrid[ny][nx] == '#') {
                        validDirs.push_back(i);
                    }
                }
            }

            if (!validDirs.empty()) {
                std::uniform_int_distribution<size_t> dist(0, validDirs.size() - 1);
                int chosenDir = validDirs[dist(rng)];
                int nx = curr.x + dx[chosenDir];
                int ny = curr.y + dy[chosenDir];
                int mx = curr.x + dx[chosenDir] / 2;
                int my = curr.y + dy[chosenDir] / 2;

                baseGrid[my][mx] = ' ';
                baseGrid[ny][nx] = ' ';
                active_cells.push_back({nx, ny});
            } else {
                active_cells.erase(active_cells.begin() + idx);
            }
        }

        // Add logical loops in baseGrid to create natural alternative routes
        int numLoops = (baseW * baseH) / 60;
        for (int i = 0; i < numLoops; i++) {
            int rx = 2 + (rng() % std::max(1, baseW - 4));
            int ry = 2 + (rng() % std::max(1, baseH - 4));
            
            // Only knock down a wall if it connects two separate paths cleanly
            if (baseGrid[ry][rx] == '#') {
                bool horiz = (baseGrid[ry][rx-1] == ' ' && baseGrid[ry][rx+1] == ' ');
                bool vert = (baseGrid[ry-1][rx] == ' ' && baseGrid[ry+1][rx] == ' ');
                if (horiz || vert) {
                    baseGrid[ry][rx] = ' ';
                }
            }
        }

        // 3. Topological Evaluation on Base Grid
        int decisionPoints = 0;
        int deadEnds = 0;
        for (int y = 1; y < baseH - 1; y++) {
            for (int x = 1; x < baseW - 1; x++) {
                if (baseGrid[y][x] == ' ') {
                    int neighbors = 0;
                    if (baseGrid[y-1][x] == ' ') neighbors++;
                    if (baseGrid[y+1][x] == ' ') neighbors++;
                    if (baseGrid[y][x-1] == ' ') neighbors++;
                    if (baseGrid[y][x+1] == ' ') neighbors++;
                    
                    if (neighbors >= 3) decisionPoints++;
                    if (neighbors == 1 && (x != 1 || y != 1)) deadEnds++;
                }
            }
        }

        int pathLen = 0;
        std::vector<std::vector<int>> distMap(baseH, std::vector<int>(baseW, -1));
        std::queue<std::pair<int, int>> q;
        q.push({1, 1});
        distMap[1][1] = 0;
        while (!q.empty()) {
            auto curr = q.front();
            q.pop();
            int cx = curr.first;
            int cy = curr.second;
            if (cx == baseW - 2 && cy == baseH - 2) {
                pathLen = distMap[cy][cx];
                break;
            }
            int dx1[4] = {0, 0, -1, 1};
            int dy1[4] = {-1, 1, 0, 0};
            for (int i = 0; i < 4; i++) {
                int nx = cx + dx1[i];
                int ny = cy + dy1[i];
                if (baseGrid[ny][nx] == ' ' && distMap[ny][nx] == -1) {
                    distMap[ny][nx] = distMap[cy][cx] + 1;
                    q.push({nx, ny});
                }
            }
        }

        // Reject poor topological candidates (only enforce high decision/dead-end thresholds for larger mazes)
        int minDec = (baseW >= 15) ? 8 : 0;
        int minDead = (baseW >= 15) ? 8 : 0;
        int minPathLen = (baseW >= 15) ? (baseW + baseH) / 2 : 1;
        if (pathLen < minPathLen || decisionPoints < minDec || deadEnds < minDead) {
            continue; // Generate another maze
        }

        // 4. Upscale to final grid
        std::vector<std::vector<char>> grid(finalH, std::vector<char>(finalW, '#'));
        if (useUpscale) {
            for (int y = 0; y < baseH; ++y) {
                int fy = offsetY + (y / 2) * 3 + (y % 2);
                int h = (y % 2 == 0) ? 1 : 2;
                for (int x = 0; x < baseW; ++x) {
                    char c = baseGrid[y][x];
                    int fx = offsetX + (x / 2) * 3 + (x % 2);
                    int w = (x % 2 == 0) ? 1 : 2;
                    
                    for (int dy = 0; dy < h; ++dy) {
                        for (int dx = 0; dx < w; ++dx) {
                            if (fy + dy < finalH && fx + dx < finalW) {
                                grid[fy + dy][fx + dx] = c;
                            }
                        }
                    }
                }
            }
        } else {
            for (int y = 0; y < baseH; ++y) {
                for (int x = 0; x < baseW; ++x) {
                    grid[offsetY + y][offsetX + x] = baseGrid[y][x];
                }
            }
        }

        // Ensure border walls are solid
        for (int x = 0; x < finalW; x++) {
            grid[0][x] = '#';
            grid[finalH - 1][x] = '#';
        }
        for (int y = 0; y < finalH; y++) {
            grid[y][0] = '#';
            grid[y][finalW - 1] = '#';
        }

        // 5. Place Start and Goal securely within the paths
        grid[2][2] = 'S';
        
        int gY = finalH - 3;
        int gX = finalW - 3;
        grid[gY][gX] = 'G';

        // 6. Convert to ASCII map and Validate Solvability
        std::vector<std::string> asciiMap;
        asciiMap.reserve(finalH);
        for (int y = 0; y < finalH; ++y) {
            asciiMap.emplace_back(grid[y].begin(), grid[y].end());
        }

        try {
            Maze candidateMaze(asciiMap);
            std::vector<Position> path;
            if (PathFinder::findPath(candidateMaze, path) && !path.empty()) {
                // Ensure the path is substantial enough to be an interesting maze
                size_t minPathSize = (finalW >= 15) ? static_cast<size_t>(finalW + finalH) : 4;
                if (path.size() >= minPathSize) {
                    outMaze = candidateMaze;
                    return true;
                }
            }
        } catch (...) {
            // Ignore evaluation errors
        }
    }

    return false; // Failed to generate valid maze within maxAttempts limit
}
