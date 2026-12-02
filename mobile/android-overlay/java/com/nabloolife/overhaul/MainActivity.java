package com.nabloolife.overhaul;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(NblStoragePlugin.class);   // must be before super.onCreate
    super.onCreate(savedInstanceState);
  }
}
