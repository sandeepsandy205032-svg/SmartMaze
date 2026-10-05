def build_maze():
    grid = [['#' for _ in range(29)] for _ in range(29)]
    
    def carve(x, y, w, h):
        for i in range(y, y+h):
            for j in range(x, x+w):
                grid[i][j] = ' '
                
    # Sanctuary (Top)
    carve(11, 1, 7, 3)
    grid[2][14] = 'G' # Goal
    
    # Final Gate (Gate 4)
    grid[4][13] = '#'
    grid[4][14] = ' '
    grid[4][15] = '#'
    
    # Hidden Passage (Gate 3)
    carve(13, 5, 3, 2)
    grid[5][14] = 'H' # Just to mark, will replace with space
    
    # Rune Courtyard
    carve(5, 7, 19, 5)
    # Runes at (7, 9), (7, 14), (7, 19)
    grid[9][9] = 'R'
    grid[9][14] = 'R'
    grid[9][19] = 'R'
    
    # Bridge Area (Gate 2)
    carve(13, 12, 3, 5)
    grid[14][14] = 'B' # Bridge
    grid[14][13] = '#'
    grid[14][15] = '#'
    
    # Central Plaza
    carve(9, 17, 11, 5)
    
    # Path to Old Houses (Right)
    carve(20, 17, 7, 3)
    carve(23, 19, 4, 7)
    grid[24][24] = 'M' # Mechanism B (Switch 2)
    
    # Old Houses Ruins
    grid[22][25] = '#'
    grid[22][24] = '#'
    
    # Path to Bridge Area from Start
    carve(13, 22, 3, 4)
    
    # Settlement Entrance (Start)
    carve(11, 26, 7, 2)
    grid[26][14] = 'S' # Start
    
    # Path to Mechanism A (Left)
    carve(5, 26, 6, 2)
    carve(3, 20, 4, 7)
    grid[22][5] = 'M' # Mechanism A (Switch 1)
    
    # Add some decorative walls/ruins inside open areas
    grid[18][11] = '#'
    grid[18][17] = '#'
    grid[20][11] = '#'
    grid[20][17] = '#'
    
    grid[8][7] = '#'
    grid[8][21] = '#'
    grid[10][7] = '#'
    grid[10][21] = '#'
    
    res = []
    for r in grid:
        res.append("".join(r))
    
    print("\n".join(res))
    
build_maze()
