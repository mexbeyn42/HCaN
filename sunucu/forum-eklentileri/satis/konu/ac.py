import sys
son=int(sys.argv[1])
print(r"""if($b==='a'){ while(ob_get_level()) ob_end_clean(); try{ $xf(); set_time_limit(50); $db=\XF::db(); $em=\XF::em(); $u=$em->find('XF:User',1); $f=$em->find('XF:Forum',52);
foreach([1,2,4,5] as $g){ $c=$em->getFinder('XF:User')->where($g===1?['user_id',-1]:['user_group_id',$g])->where('user_id','<>',1)->fetchOne(); $gor=$g===1?\XF::asVisitor(\XF::repository('XF:User')->getGuestUser(),fn()=>$f->canView()):($c?\XF::asVisitor($c,fn()=>$f->canView()):null); echo 'D grup ',$g,' gorur: ',json_encode($gor),"\n"; if($g<3&&$gor) throw new \Exception('bolum acik'); }
echo 'D uzanti ',strpos(\XF::options()->attachmentExtensions,'zip')!==false?'zip var':'YOK',"\n";
$K=json_decode(file_get_contents($X.'internal_data/temp/yenitek/konular.json'),true); $n=0;
foreach($K as $k){ if($n>=SON) break; if($v=$db->fetchOne('SELECT thread_id FROM xf_thread WHERE node_id=52 AND title=?',$k['t'])){ continue; }
$h=md5(uniqid('',true)); $koy=\TekBilgin\Bot\Islem::ekleyici($u,$h); $m=$k['m']; $say=0;
foreach($k['r'] as $i=>$r){ $id=$koy($X.'internal_data/temp/yenitek/'.$r,'tek-'.strtolower($r)); if(!$id) throw new \Exception('ek '.$r); $m=str_replace('%'.$i.'%',$id,$m); $say++; }
$id=$koy($X.'internal_data/temp/yenitek/'.$k['z'],$k['z']); if(!$id) throw new \Exception('zip '.$k['z']); $say++;
$db->query("INSERT INTO xf_tek_dl_dosya (data_id,durum,tarih) SELECT data_id,3,? FROM xf_attachment WHERE attachment_id=? ON DUPLICATE KEY UPDATE durum=3",[time(),$id]);
$m=str_replace('%z%',$id,$m);
$t=\XF::asVisitor($u,function() use($f,$k,$m,$h){ $s=\XF::service('XF:Thread\Creator',$f); $s->setIsAutomated(); $s->setPerformValidations(false); $s->setContent($k['t'],$m); $s->logIp(false); $s->setAttachmentHash($h); $s->setDiscussionState('visible'); if(!$s->validate($e)) throw new \Exception(implode(' | ',$e)); return $s->save(); });
$ek=$db->fetchOne("SELECT COUNT(*) FROM xf_attachment WHERE content_type='post' AND content_id=? AND unassociated=0",$t->first_post_id);
echo 'D ',$t->thread_id,' ek ',$ek,'/',$say,' ',$k['t'],"\n"; $n++; }
}catch(\Throwable $e){echo 'D HATA ',$e->getMessage(),' ',$e->getLine(),"\n";} }""".replace('SON',str(son)))
