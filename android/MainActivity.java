package studio.tidelap.inkrally;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
public class MainActivity extends Activity {
 private WebView game;
 public void onCreate(Bundle state){
  super.onCreate(state);
  game=new WebView(this);
  game.setOverScrollMode(2);
  game.getSettings().setJavaScriptEnabled(true);
  setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
  game.getSettings().setMediaPlaybackRequiresUserGesture(false);
  game.getSettings().setDomStorageEnabled(true);
  game.getSettings().setAllowFileAccess(false);
  game.getSettings().setAllowContentAccess(false);
  setContentView(game);
  game.addJavascriptInterface(new Object(){
   @android.webkit.JavascriptInterface public void share(String code){
    if(code==null || !code.matches("[0-9]{6}"))return;
    runOnUiThread(new Runnable(){public void run(){
     android.content.Intent text=new android.content.Intent(android.content.Intent.ACTION_SEND);
     text.setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT,"一起来玩画轮飞驰！进入多人竞速，在同一服务器输入房间号 "+code);
     startActivity(android.content.Intent.createChooser(text,"邀请好友"));
    }});
   }
  },"RallyInvite");
  game.loadUrl("file:///android_asset/island.html");
 }
 public void onWindowFocusChanged(boolean focused){
  super.onWindowFocusChanged(focused);
  if(focused)getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 protected void onPause(){game.evaluateJavascript("window.rallyBackground?.(true)",null);game.onPause();super.onPause();}
 protected void onResume(){super.onResume();game.onResume();game.evaluateJavascript("window.rallyBackground?.(false)",null);}
 protected void onDestroy(){game.destroy();super.onDestroy();}
}
