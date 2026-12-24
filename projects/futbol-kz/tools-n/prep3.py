exec(open('prep2.py').read().split("cut(Image.open")[0])
im=Image.open('../v3/art/ev1-4.jpg').convert('RGB');b=Image.fromarray(up.run(m,np.asarray(im.resize((648,360)))));b=b.resize((1620,900));h=(half(b,6)*235+12).astype(np.uint8);Image.fromarray(h).save(I+'evt.jpg',quality=92);print(im.size)
