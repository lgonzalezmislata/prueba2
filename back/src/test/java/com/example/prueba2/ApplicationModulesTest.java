package com.example.prueba2;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ApplicationModulesTest {

    @Test
    void verifiesModuleStructure() {
        ApplicationModules.of(Prueba2Application.class).verify();
    }
}
