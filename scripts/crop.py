import sys;from PIL import Image
S,out,cols,*n=sys.argv[1:];I=[Image.open(f'{S}/{x}.png') for x in n];c=int(cols);w=max(i.width for i in I);h=max(i.height for i in I);o=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)),'white')
for k,i in enumerate(I):o.paste(i,(w*(k%c),h*(k//c)))
o.save(f'{S}/{out}.png')
