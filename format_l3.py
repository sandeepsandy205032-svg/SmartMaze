with open('l3_new_map.txt') as f:
    lines = [line.strip() for line in f if line.strip()]

cpp_string = '"' + '\\n"\\\n"'.join(lines) + '"'

with open('l3_cpp_literal.txt', 'w') as f:
    f.write(cpp_string)
