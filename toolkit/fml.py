# -*- coding: utf-8 -*-
"""Unicode Malayalam -> FML (ASCII) encoding for assets/FML-Padmanabha-Bold.ttf.
Mapping derived from the font's glyphs. Usage: from fml import conv; conv("മലയാളം")
Text inside «...» is left untouched (cap.py renders it in Roboto)."""
import re
V='\u0d4d'
CONS=dict(zip('കഖഗഘങചഛജഝഞടഠഡഢണതഥദധനപഫബഭമയരറലളഴവശഷസഹ','IJKLMNOPQRSTUVWXYZ[\\]^_`abcdfefghijkl'))
# fix: റ=d, ല=e (zip above is positional; set explicitly)
CONS.update({'യ':'b','ര':'c','റ':'d','ല':'e','ള':'f','ഴ':'g','വ':'h','ശ':'i','ഷ':'j','സ':'k','ഹ':'l'})
VOW={'അ':'A','ആ':'B','ഇ':'C','ഈ':'Cu','ഉ':'D','ഊ':'Du','ഋ':'E','എ':'F','ഏ':'G','ഐ':'sF','ഒ':'H','ഓ':'Hm','ഔ':'Hu'}
SIGN={'ാ':'m','ി':'n','ീ':'o','ു':'p','ൂ':'q','ൃ':'r','ൗ':'u','ം':'w','ഃ':'x'}
PRE={'െ':('s',''),'േ':('t',''),'ൈ':('ss',''),'ൊ':('s','m'),'ോ':('t','m'),'ൌ':('s','u')}
CHILLU={'ൺ':'\xac','ൻ':'\xb3','ർ':'\xc0','ൽ':'\xc2','ൾ':'\xc4','ൿ':'Iv'}
LIG={'ക്ക':'\xa1','ക്ല':'\xa2','ക്ഷ':'\xa3','ഗ്ഗ':'\xa4','ഗ്ല':'\xa5','ങ്ക':'\xa6','ങ്ങ':'\xa7',
'ച്ച':'\xa8','ഞ്ച':'\xa9','ഞ്ഞ':'\xaa','ട്ട':'\xab','ണ്ണ':'\xae','ത്ത':'\xaf','ത്ഥ':'\xb0',
'ദ്ദ':'\xb1','ദ്ധ':'\xb2','ന്ത':'\xb4','ന്ദ':'\xb5','ന്ന':'\xb6','ന്മ':'\xb7','പ്പ':'\xb8',
'പ്ല':'\xb9','ബ്ബ':'\xba','ബ്ല':'\xbb','മ്പ':'\xbc','മ്മ':'\xbd','മ്ല':'\xbe','യ്യ':'\xbf',
'റ്റ':'\xe4','ല്ല':'\xc3','ള്ള':'\xc5','വ്വ':'\xc6','ശ്ല':'\xc7','ശ്ശ':'\xc8','സ്ല':'\xc9',
'സ്സ':'\xca','സ്റ്റ':'\xcc','ഡ്ഡ':'\xcd','ക്ട':'\xce','ബ്ധ':'\xcf','ബ്ദ':'\xd0','ച്ഛ':'\xd1',
'ഹ്മ':'\xd2','ഹ്ന':'\xd3','ന്ധ':'\xd4','ത്സ':'\xd5','ജ്ജ':'\xd6','ണ്മ':'\xd7','സ്ഥ':'\xd8',
'ന്ഥ':'\xd9','ജ്ഞ':'\xda','ത്ഭ':'\xdb','ശ്ച':'\xdd','ണ്ഡ':'\xde','ത്മ':'\xdf','ക്ത':'\xe0',
'ഗ്ന':'\xe1','ന്റ':'\xe2','ഷ്ട':'\xe3','ണ്ട':'\xef'}
OLDCHIL={'ണ':'ൺ','ന':'ൻ','ര':'ർ','ല':'ൽ','ള':'ൾ','ക':'ൿ'}
PUNCT={'-':'\xfe','‘':'"','’':"'",'“':'""','”':"''",'×':'$','−':'-','–':'-','—':'-'}

def _cluster(cs):
    """cs: virama-joined consonants -> (head, last, ra, ya).
    Pre-base signs and the ്ര hook attach to the LAST ligature unit only."""
    ra=ya=''
    if len(cs)>1 and cs[-1]=='ര' and cs[-2]!='റ':
        ra='{'; cs=cs[:-1]
    elif len(cs)>1 and cs[-1]=='യ' and cs[-2]!='യ':
        ya='y'; cs=cs[:-1]          # ്യ sign
    elif len(cs)>1 and cs[-1]=='വ' and cs[-2]!='വ':
        ya='z'; cs=cs[:-1]          # ്വ sign
    units=[]; i=0
    while i<len(cs):
        for L in (3,2):
            if i+L<=len(cs) and V.join(cs[i:i+L]) in LIG:
                units.append(LIG[V.join(cs[i:i+L])]); i+=L; break
        else:
            units.append(CONS[cs[i]]); i+=1
    head=''.join(u+'v' for u in units[:-1])
    return head, units[-1], ra, ya

def _ml(s):
    s=s.replace('\u200c','').replace('\u200b','')
    for b,c in OLDCHIL.items(): s=s.replace(b+V+'\u200d',c)
    s=s.replace('\u200d','')
    s=s.replace('ൻറ','ന്റ').replace('ൻ്റ','ന്റ')  # chillu-n + ra forms of ന്റ
    o=[]; i=0; n=len(s)
    while i<n:
        ch=s[i]
        if ch in CONS:
            cs=[ch]; i+=1
            while i+1<n and s[i]==V and s[i+1] in CONS:
                cs.append(s[i+1]); i+=2
            # virama-final
            vir = i<n and s[i]==V
            if vir: i+=1
            sign=''; pb=('','')
            if not vir and i<n and s[i] in PRE: pb=PRE[s[i]]; i+=1
            elif not vir and i<n and s[i] in SIGN and s[i] not in 'ംഃ': sign=SIGN[s[i]]; i+=1
            h,last,ra,ya=_cluster(cs)
            o.append(h+pb[0]+ra+last+ya+pb[1]+sign+('v' if vir else ''))
        elif ch in VOW: o.append(VOW[ch]); i+=1
        elif ch in SIGN: o.append(SIGN[ch]); i+=1
        elif ch in CHILLU: o.append(CHILLU[ch]); i+=1
        elif ch==V: o.append('v'); i+=1
        elif ch in PUNCT: o.append(PUNCT[ch]); i+=1
        else: o.append(ch); i+=1
    return ''.join(o)

LATIN=re.compile(r'[A-Za-z][A-Za-z0-9.&\'/-]*(?:\s+[A-Za-z][A-Za-z0-9.&\'/-]*)*')
def parts(text):
    """-> [(is_english, string)]. FML output bytes include « (ട്ട) and » (ബ്ല),
    so callers must use this instead of splitting converted text on «».
    Text inside «...» and bare Latin words are English (set in Roboto)."""
    out=[]
    for k,p in enumerate(re.split(r'[«»]',text)):
        if k%2: out.append((True,p)); continue
        pos=0
        for m in LATIN.finditer(p):
            if m.start()>pos: out.append((False,_ml(p[pos:m.start()])))
            out.append((True,m.group(0))); pos=m.end()
        if pos<len(p): out.append((False,_ml(p[pos:])))
    return [x for x in out if x[1]]

def conv(text):
    return ''.join(s if en else s for en,s in parts(text))

if __name__=='__main__':
    import sys; print(conv(' '.join(sys.argv[1:])))
