import random

def generate_maze(reqWidth, reqHeight, seed):
    random.seed(seed)
    
    width = max(5, reqWidth)
    height = max(5, reqHeight)
    if width % 2 == 0: width += 1
    if height % 2 == 0: height += 1

    useUpscale = (width >= 21 and height >= 21)
    baseW = (width + 1) // 2 if useUpscale else width
    baseH = (height + 1) // 2 if useUpscale else height
    if baseW % 2 == 0: baseW += 1
    if baseH % 2 == 0: baseH += 1

    if useUpscale:
        width = baseW * 2 - 1
        height = baseH * 2 - 1

    baseGrid = [['#' for _ in range(baseW)] for _ in range(baseH)]
    
    stack = [(1, 1)]
    baseGrid[1][1] = ' '
    
    dx = [0, 0, -2, 2]
    dy = [-2, 2, 0, 0]
    
    while stack:
        cx, cy = stack[-1]
        valid_dirs = []
        for i in range(4):
            nx, ny = cx + dx[i], cy + dy[i]
            if 0 < nx < baseW - 1 and 0 < ny < baseH - 1:
                if baseGrid[ny][nx] == '#':
                    valid_dirs.append(i)
        
        if valid_dirs:
            d = random.choice(valid_dirs)
            nx, ny = cx + dx[d], cy + dy[d]
            mx, my = cx + dx[d]//2, cy + dy[d]//2
            baseGrid[my][mx] = ' '
            baseGrid[ny][nx] = ' '
            stack.append((nx, ny))
        else:
            stack.pop()

    grid = [['#' for _ in range(width)] for _ in range(height)]
    
    if useUpscale:
        for y in range(baseH):
            for x in range(baseW):
                c = baseGrid[y][x]
                fy = y * 2
                fx = x * 2
                grid[fy][fx] = c
                if fx + 1 < width: grid[fy][fx+1] = c
                if fy + 1 < height: grid[fy+1][fx] = c
                if fx + 1 < width and fy + 1 < height: grid[fy+1][fx+1] = c
    else:
        grid = baseGrid
        
    numRooms = (width * height) // 100
    for _ in range(numRooms):
        rw = random.randint(4, 7)
        rh = random.randint(4, 7)
        rx = random.randint(2, max(2, width - rw - 2))
        ry = random.randint(2, max(2, height - rh - 2))
        for cy in range(ry, ry + rh):
            for cx in range(rx, rx + rw):
                if cy < height - 1 and cx < width - 1:
                    grid[cy][cx] = ' '
        if rw >= 5 and rh >= 5 and random.random() < 0.3:
            grid[ry + rh//2][rx + rw//2] = '#' # Pillar

    numLoops = (width * height) // 150
    for _ in range(numLoops):
        rx = random.randint(2, width - 4)
        ry = random.randint(2, height - 4)
        grid[ry][rx] = ' '
        grid[ry+1][rx] = ' '
        grid[ry][rx+1] = ' '
        grid[ry+1][rx+1] = ' '

    for x in range(width):
        grid[0][x] = '#'
        grid[height-1][x] = '#'
    for y in range(height):
        grid[y][0] = '#'
        grid[y][width-1] = '#'
        
    for dy in range(-1, 2):
        for dx in range(-1, 2):
            grid[2+dy][2+dx] = ' '
            grid[height-3+dy][width-3+dx] = ' '
            
    grid[2][2] = 'S'
    grid[height-3][width-3] = 'G'
    
    for row in grid:
        print("".join(row))

generate_maze(41, 41, 42)
