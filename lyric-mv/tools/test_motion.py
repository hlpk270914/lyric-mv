"""Deliberately synthetic frames only, each case exercises a separate diagnostic."""
import unittest
import numpy as np
from motion import Motion


class MotionTests(unittest.TestCase):
    def setUp(self):
        self.rgb = np.random.default_rng(7242).integers(30,225,(108,192,3),dtype=np.uint8)

    def run_detection(self,frames,shots=None,start=0):
        m=Motion(dict(shots=shots or [{'id':'x','at':0}]),start,30)
        for i,x in enumerate(frames):
            m.push(i,x)
        return m.result()

    def test_isolated_pop_and_hard_cut(self):
        frames=[self.rgb,255-self.rgb,self.rgb]
        r=self.run_detection(frames,start=1.5)
        self.assertEqual(r['shots'][0]['pops'],[1])
        self.assertAlmostEqual(r['alerts'][0]['songSec'],1.53333)
        two=self.run_detection(frames,[dict(id='a',at=0),dict(id='b',at=1/30)])
        self.assertEqual(sum(x['popsCount'] for x in two['shots']),0)

    def test_camera_reversal_large_jump_and_nonuniform_cadence(self):
        frames=[np.roll(self.rgb,x,axis=1) for x in [0,4,0,25,26,27]]
        r=self.run_detection(frames)['shots'][0]
        self.assertIn(1,r['reversals'])
        self.assertIn(3,r['jumps'])
        cadence=[np.roll(self.rgb,x//2,axis=1) for x in range(30)]
        self.assertIn('cadence',[a['code'] for a in self.run_detection(cadence)['alerts']])

    def test_static_actor_can_be_detected_inside_a_moving_background(self):
        frames=[]
        for i in range(45):
            x=np.roll(self.rgb,i,axis=1)
            x[:54,:96]=self.rgb[:54,:96]
            frames.append(x)
        result=self.run_detection(frames,[dict(id='a',at=0,motionRegion=[0,0,.5,.5],cast='A',performance='acting')])
        self.assertIn('actor',[a['code'] for a in result['alerts']])
        self.assertEqual(result['shots'][0]['longestQuietFrames'],45)
        self.assertFalse(any(a['code']=='hold' for a in self.run_detection(frames)['alerts']))

    def test_duplicate_compositions_are_review_items(self):
        r=self.run_detection([self.rgb]*10,[dict(id='a',at=0),dict(id='b',at=.1)])
        self.assertEqual(r['alerts'][0]['shot'],'b')
        self.assertEqual(r['alerts'][0]['code'],'repeat')
